/**
 * Resolves a public asset path across dev server, GitHub Pages subpath,
 * and standalone single-file HTML builds (via window.__EMBEDDED_ASSETS__).
 */
export function resolvePublicAsset(relPath: string): string {
  const clean = relPath.split('?')[0].replace(/^\.\//, '').replace(/^\//, '');
  if (typeof window !== 'undefined') {
    const embedded = (window as unknown as { __EMBEDDED_ASSETS__?: Record<string, string> }).__EMBEDDED_ASSETS__;
    if (embedded && embedded[clean]) {
      return embedded[clean];
    }
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${clean}`;
}
