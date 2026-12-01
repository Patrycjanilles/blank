/** Prefix public assets for GitHub Pages (`/blank/`) and local `/`. */
export function asset(path) {
    const base = import.meta.env.BASE_URL || '/'
    return `${base}${String(path).replace(/^\//, '')}`
}
