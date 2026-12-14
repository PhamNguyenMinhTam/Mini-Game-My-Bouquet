export function parseApiOrigin(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && url.href === url.origin + '/' ? url.origin : null;
  } catch {
    return null;
  }
}
