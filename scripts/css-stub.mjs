export async function load(url, context, next) {
  if (url.endsWith('.module.css')) return { format: 'module', source: 'export default new Proxy({}, { get: (_, k) => String(k) })', shortCircuit: true }
  return next(url, context)
}
