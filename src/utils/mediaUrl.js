/**
 * Images moved from AWS (S3 bucket, now access-disabled) to the Hostinger server,
 * which serves uploads at `<api origin>/uploads/<folder>/<file>`. Stored URLs in the
 * DB are still in two broken forms:
 *   - old:  https://abhushan-vatika-04.s3.ap-south-1.amazonaws.com/products/x.webp
 *   - new:  http://localhost:4000/uploads/products/x.png   (backend's public URL env unset)
 * Both are rewritten here to `<MEDIA_BASE_URL>/uploads/products/x.*`.
 */
function resolveMediaBaseUrl() {
  const explicit = import.meta.env.VITE_MEDIA_BASE_URL
  if (explicit) return explicit.replace(/\/+$/, '')
  const api = import.meta.env.VITE_API_BASE_URL
  if (api && /^https?:\/\//i.test(api)) return new URL(api).origin
  return 'https://api.abhushanvatika.in'
}

export const MEDIA_BASE_URL = resolveMediaBaseUrl()

const S3_URL = /^https?:\/\/[^/]*\.?s3[.-][^/]*amazonaws\.com\/(.+)$/i
const LOCALHOST_URL = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/(.+)$/i

export function resolveMediaUrl(url) {
  if (typeof url !== 'string' || !url) return url

  const s3 = url.match(S3_URL)
  if (s3) return `${MEDIA_BASE_URL}/uploads/${s3[1]}`

  const local = url.match(LOCALHOST_URL)
  if (local) return `${MEDIA_BASE_URL}/${local[1]}`

  // Bare relative paths like "uploads/products/x.png" or "/uploads/..."
  if (/^\/?uploads\//i.test(url)) return `${MEDIA_BASE_URL}/${url.replace(/^\/+/, '')}`

  return url
}

/** Deep-walks an API response body and fixes every image URL string in it. */
export function normalizeMediaUrls(value) {
  if (typeof value === 'string') return resolveMediaUrl(value)
  if (Array.isArray(value)) return value.map(normalizeMediaUrls)
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = normalizeMediaUrls(v)
    return out
  }
  return value
}
