import { adminLabel, adminText } from './admin'

// Only translate schema metadata. Values, defaults and localized editorial data
// must keep their original language, even when the interface language changes.
export function localizeAdminConfig<T>(config: T): T {
  const seen = new WeakSet<object>()
  function visit(node: unknown) {
    if (!node || typeof node !== 'object' || seen.has(node)) return
    seen.add(node)
    if (Array.isArray(node)) return node.forEach(visit)
    const record = node as Record<string, unknown>
    for (const key of ['label', 'description', 'singular', 'plural', 'group', 'placeholder', 'singularLabel', 'pluralLabel']) {
      const value = record[key]
      if (typeof value === 'string' && adminText(value, 'de') !== value) record[key] = adminLabel(value)
    }
    for (const key of ['admin', 'fields', 'tabs', 'labels', 'options', 'blocks']) visit(record[key])
  }
  visit(config)
  return config
}
