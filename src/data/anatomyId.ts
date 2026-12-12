declare const anatomyIdBrand: unique symbol
export type AnatomyId = string & { readonly [anatomyIdBrand]: true }

export function createAnatomyId(value: string): AnatomyId {
  if (!/^anatomy:[^:\s]+(?::[^:\s]+)*$/.test(value)) {
    throw new Error(`Invalid anatomy ID "${value}": IDs must use the anatomy: namespace and non-empty segments.`)
  }
  return value as AnatomyId
}
