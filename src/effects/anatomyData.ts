/**
 * Data contract for anatomical claims that may drive 3D markers.
 *
 * BOT8 does not invent anatomy. Every record must carry a reviewed claim from
 * the anatomy research/data owners (Bot1/Bot2). Unreviewed or malformed records
 * are rejected before any geometry is created.
 *
 * These validators check field presence and shape, not canonical ID membership.
 * The canonical ID helpers in the integration `src/data/muscleIds.ts` are not
 * available in this standalone baseline, so BOT8 does not import Bot1/Bot2 data
 * code. Callers must supply canonical IDs from the anatomy data owners and must
 * not synthesize muscle IDs, subdivisions, or action tokens; test fixtures use
 * non-canonical `fixture:*` sentinels only to assert pass-through.
 */

export type ClaimReview = 'reviewed' | 'pending-review'

export type AnatomyClaim = {
  /** Stable reference/citation ID owned by Bot1/Bot2. */
  referenceId: string
  reviewStatus: ClaimReview
}

export type AttachmentRole = 'origin' | 'insertion'

export type AttachmentSite = {
  /** Structure ID of the muscle/structure the site belongs to. */
  structureId: string
  role: AttachmentRole
  /** Structure ID of the bone/landmark the site attaches to. */
  targetStructureId: string
  /** Human-readable site label from the reviewed source. */
  siteLabel: string
  /** Position in `structureId` mesh-local space, supplied by the reviewed dataset. */
  localPosition?: readonly [number, number, number]
  /** Position in `targetStructureId` mesh-local space. Required for connectors. */
  targetLocalPosition?: readonly [number, number, number]
  claim: AnatomyClaim
}

export type ActionIndicatorRecord = {
  structureId: string
  /** Reviewed action text from the anatomy dataset. */
  actionLabel: string
  /** Named joint the action occurs at. */
  jointLabel: string
  /** Reviewed direction of pull. `local` is mesh space; `world` is scene space. */
  direction: readonly [number, number, number]
  space?: 'local' | 'world'
  /** Position in `structureId` mesh-local space where the arrow is drawn. */
  anchorLocalPosition?: readonly [number, number, number]
  claim: AnatomyClaim
}

export type RejectedClaim<T> = {
  record: T
  reason: string
}

export type ClaimValidation<T> = {
  verified: readonly T[]
  rejected: readonly RejectedClaim<T>[]
}

export function isReviewedClaim(claim: AnatomyClaim | undefined): boolean {
  return Boolean(claim && claim.reviewStatus === 'reviewed' && claim.referenceId.trim().length > 0)
}

const isText = (value: string | undefined): boolean => Boolean(value && value.trim().length > 0)
const isVec3 = (value: readonly number[] | undefined): boolean =>
  Boolean(value && value.length === 3 && value.every((component) => Number.isFinite(component)))

/** Reject anything that is not a reviewed, resolvable attachment claim. */
export function validateAttachmentSites(
  records: readonly AttachmentSite[],
): ClaimValidation<AttachmentSite> {
  const verified: AttachmentSite[] = []
  const rejected: RejectedClaim<AttachmentSite>[] = []
  for (const record of records) {
    let reason: string | null = null
    if (!isText(record.structureId)) reason = 'missing structureId'
    else if (record.role !== 'origin' && record.role !== 'insertion') reason = 'invalid attachment role'
    else if (!isText(record.targetStructureId)) reason = 'missing targetStructureId'
    else if (!isText(record.siteLabel)) reason = 'missing siteLabel'
    else if (record.localPosition !== undefined && !isVec3(record.localPosition)) reason = 'invalid localPosition'
    else if (record.targetLocalPosition !== undefined && !isVec3(record.targetLocalPosition)) reason = 'invalid targetLocalPosition'
    else if (!isReviewedClaim(record.claim)) reason = 'claim is not reviewed'

    if (reason) rejected.push({ record, reason })
    else verified.push(record)
  }
  return { verified, rejected }
}

/** Reject anything that is not a reviewed, directed action claim. */
export function validateActionIndicators(
  records: readonly ActionIndicatorRecord[],
): ClaimValidation<ActionIndicatorRecord> {
  const verified: ActionIndicatorRecord[] = []
  const rejected: RejectedClaim<ActionIndicatorRecord>[] = []
  for (const record of records) {
    let reason: string | null = null
    if (!isText(record.structureId)) reason = 'missing structureId'
    else if (!isText(record.actionLabel)) reason = 'missing actionLabel'
    else if (!isText(record.jointLabel)) reason = 'missing jointLabel'
    else if (!isVec3(record.direction)) reason = 'invalid direction'
    else if (Math.hypot(...(record.direction as readonly [number, number, number])) < 1e-6) reason = 'zero-length direction'
    else if (record.space !== undefined && record.space !== 'local' && record.space !== 'world') reason = 'invalid direction space'
    else if (record.anchorLocalPosition !== undefined && !isVec3(record.anchorLocalPosition)) reason = 'invalid anchorLocalPosition'
    else if (!isReviewedClaim(record.claim)) reason = 'claim is not reviewed'

    if (reason) rejected.push({ record, reason })
    else verified.push(record)
  }
  return { verified, rejected }
}

/** A reviewed attachment can only be drawn when its source point was supplied. */
export function isRenderableAttachment(record: AttachmentSite): boolean {
  return isVec3(record.localPosition)
}

/** Connectors need both reviewed endpoints; neither is inferred from geometry. */
export function hasAttachmentConnector(record: AttachmentSite): boolean {
  return isRenderableAttachment(record) && isVec3(record.targetLocalPosition)
}

/** A reviewed action can only be drawn when its reviewed anchor was supplied. */
export function isRenderableAction(record: ActionIndicatorRecord): boolean {
  return isVec3(record.anchorLocalPosition)
}
