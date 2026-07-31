// Tenant slugs live at the URL root (domain.com/<slug>), so they must never
// collide with real app routes. Any top-level route segment goes here.
export const RESERVED_SLUGS = new Set([
  "api",
  "login",
  "signup",
  "logout",
  "onboarding",
  "dashboard",
  "admin",
  "auth",
  "app",
  "www",
  "static",
  "_next",
  "public",
  "assets",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "settings",
  "account",
  "billing",
  "help",
  "support",
  "about",
  "contact",
  "terms",
  "privacy",
])

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export type SlugValidation = { valid: true } | { valid: false; reason: string }

export function validateSlug(slug: string): SlugValidation {
  if (slug.length < 3) return { valid: false, reason: "Too short (min 3 characters)." }
  if (slug.length > 63) return { valid: false, reason: "Too long (max 63 characters)." }
  if (!SLUG_RE.test(slug))
    return { valid: false, reason: "Use lowercase letters, numbers, and hyphens only." }
  if (RESERVED_SLUGS.has(slug)) return { valid: false, reason: "This name is reserved." }
  return { valid: true }
}
