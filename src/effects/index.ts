/**
 * Narrow BOT8 adaptation barrel for the Codex baseline.
 *
 * Intentionally does not export hologram, scan, atmosphere, muscle-surface,
 * layer-crossfade, technical-scan, isolation-transition or react-wrapper code.
 * Import only these factories; Bot4/Codex owns mounting and selection state.
 *
 * Teardown: dispose BOT8-owned resources, then remove BOT8 effect children from
 * any source mesh before viewer-owned recursive disposal. Never let viewer
 * cleanup traverse or dispose a BOT8-owned outline material.
 */
export {
  EffectResourceTracker,
  attachEffectResources,
  countEffectResources,
  disposeEffectResources,
  type DisposableResource,
  type EffectObject,
} from './EffectResourceTracker'
export { EffectClock, type EffectTick } from './EffectClock'
export {
  resolveEffectQuality,
  type EffectMotion,
  type EffectQuality,
  type EffectQualityOptions,
  type EffectTier,
} from './EffectQuality'
export {
  createSelectionOutline,
  updateSelectionOutline,
  type SelectionOutlineOptions,
} from './outline'
export {
  isReviewedClaim,
  validateAttachmentSites,
  validateActionIndicators,
  isRenderableAttachment,
  hasAttachmentConnector,
  isRenderableAction,
  type AnatomyClaim,
  type AttachmentRole,
  type AttachmentSite,
  type ActionIndicatorRecord,
  type ClaimReview,
  type ClaimValidation,
  type RejectedClaim,
} from './anatomyData'
export {
  createAttachmentMarkers,
  type AttachmentMarkerOptions,
  type AttachmentMarkers,
  type StructureMeshes,
} from './anatomy/attachmentMarkers'
export {
  createActionIndicators,
  type ActionIndicatorOptions,
  type ActionIndicators,
} from './anatomy/actionIndicators'
