export function isPreviewMode(value: unknown): boolean {
  return value === true || value === 'true' || value === '1'
}
