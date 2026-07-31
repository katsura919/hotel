# Hotel Landing Page SaaS — Implementation Plan

Multi-tenant SaaS where hotel owners build landing pages + manage hotel data. No payments in scope. Images via Cloudinary. Data + auth via Supabase.

## Stack (installed)

- Next.js 16 (App Router), React 19, TypeScript
- TailwindCSS 4, shadcn/ui, lucide-react
- Supabase: Postgres, Auth, RLS (`@supabase/supabase-js`, `@supabase/ssr`)
- dnd-kit (`@dnd-kit/core`, `/sortable`, `/utilities`) — page builder drag/drop
- zod — section config + form validation
- react-hook-form + `@hookform/resolvers` — dashboard forms
- date-fns — booking date logic
- next-cloudinary — image upload widget + optimized delivery

## Key architecture decisions (from audit)

1. **Tenant routing:** use path prefix `/[slug]` at root BUT with a reserved-word blocklist enforced at slug creation. App routes (`/login`, `/signup`, `/dashboard`, `/api`) live above the tenant catch-all. Slug uniqueness enforced in DB.
2. **Booking = inquiry only (MVP).** No availability engine, no double-booking guard yet. Status starts `Pending`, owner confirms manually. UI labeled "Request Booking". Real availability = Phase 4.
3. **RLS dual-policy per table:** owner gets full CRUD (`user_id = auth.uid()`); anonymous gets SELECT only, gated on `published = true`.
4. **`config` is typed jsonb.** Every section type has a zod schema. Validate on save. `page_sections` carries a `section_version` int for future migrations.
5. **Reserved SQL words avoided:** section ordering column is `position`, not `order`.
6. **Room slug unique per business** (composite `business_id, slug`), not global.

---

## Phase 0 — Foundation & Supabase wiring

Goal: app talks to Supabase, schema live, auth works. No features yet.

- [ ] Supabase clients: `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server, cookie-based via `@supabase/ssr`), `lib/supabase/middleware.ts` (session refresh).
- [ ] `middleware.ts` at root — refresh session, redirect unauth users away from `/dashboard`.
- [ ] Env: `.env.local` set (done). Add `SUPABASE_SERVICE_ROLE_KEY` when server-side admin ops needed.
- [ ] DB schema (SQL migration): `businesses`, `pages`, `page_sections`, `rooms`, `room_images`, `amenities`, `room_amenities`, `bookings`, `gallery`. See Schema section below.
- [ ] RLS policies on every table (dual-policy pattern).
- [ ] Seed script: 1 demo business + rooms for local dev.

Exit: can query own business from a server component; anon can read published rows only.

## Phase 1 — Auth & Dashboard shell

Goal: sign up, log in, land in an empty dashboard scoped to your business.

- [ ] Auth pages: `/login`, `/signup` (Supabase email/password). Email confirm flow.
- [ ] On first login → create `businesses` row (name + slug). Slug validation: unique + reserved-word blocklist.
- [ ] Dashboard layout `/dashboard` — sidebar nav (Overview, Landing Page, Rooms, Bookings, Amenities, Gallery, Guests, Settings), auth guard.
- [ ] Overview page: placeholder stat cards (rooms count, pending bookings).
- [ ] Sign-out.

Exit: full auth loop; each user sees only their business.

## Phase 2 — CMS: hotel data management

Goal: owner manages all business content. This is the data the public pages + builder consume.

- [ ] **Rooms CRUD:** list, create, edit, delete. Fields: name, slug (auto from name, unique per business), description, price, capacity, featured, cover_image. Forms = react-hook-form + zod.
- [ ] **Room images:** upload via Cloudinary, store URL + position in `room_images`. Reorder.
- [ ] **Amenities CRUD:** name + icon. Assign to rooms (`room_amenities` join).
- [ ] **Gallery:** upload photos, category tag (Rooms/Exterior/Interior/Restaurant/Pool).
- [ ] **Settings:** business name, slug (with re-validation), logo, theme (primary/secondary/accent color, border radius, font, button style) → stored on `businesses.theme` jsonb.
- [ ] **Bookings list:** read-only table (guest, room, dates, status) + status change dropdown.
- [ ] **Guests:** derived from bookings (name/email/phone + history). Read-only MVP.

Exit: owner can fully populate a hotel's data. Cloudinary integrated.

## Phase 3 — Public pages (data-driven)

Goal: live public hotel site generated from CMS data. No builder yet — use one fixed template.

- [ ] Root tenant route `app/[slug]/page.tsx` — resolve business by slug, 404 if unpublished/missing.
- [ ] Fixed landing template renders section components from hotel data (hero, about, featured rooms, amenities, gallery, contact, footer).
- [ ] Room detail `app/[slug]/rooms/[roomSlug]/page.tsx` — images, price, description, amenities, "Request Booking" button.
- [ ] Booking page `app/[slug]/book/page.tsx` — form: check-in, check-out (date-fns), guests, room select, guest info → inserts `bookings` row (status Pending). Confirmation screen.
- [ ] Theme applied via CSS variables from `businesses.theme`.

_SEO deferred (per-hotel metadata / OG) — out of scope for now._

Exit: shareable public hotel site, live booking inquiries flow to dashboard.

## Phase 4 — Landing Page Builder (visual)

Goal: replace fixed template with drag/drop builder editing `page_sections` JSON.

- [ ] Section registry: map `type` → { component, zod config schema, default config, inspector fields }.
- [ ] Builder shell: Canvas, Sidebar (add section), Inspector (edit selected), Toolbar (save/publish/preview), SectionRenderer.
- [ ] dnd-kit: add / remove / reorder sections → persists `position` + `config` to `page_sections`.
- [ ] Inspector forms auto-generated per section schema (react-hook-form + zod).
- [ ] Dynamic sections (Featured Rooms, Amenities, Gallery, Testimonials) read live CMS data; static sections (Hero, About, Contact, Footer) store config in JSON.
- [ ] Live preview + Publish toggle (`pages.published`).
- [ ] Public route swaps from fixed template → renders `page_sections` array.

Section set (MVP builder): Hero, About, Featured Rooms, Amenities, Gallery, Testimonials (manual), Contact, Footer.

Exit: owner visually builds/reorders/publishes landing page; public page reflects it.

## Phase 5 — Polish & hardening

- [ ] Reserved-slug edge cases, slug rename redirects.
- [ ] Image optimization / Cloudinary transforms (responsive sizes).
- [ ] Loading/error/empty states across dashboard.
- [ ] `config` schema versioning migration path.
- [ ] Rate-limit booking form (anti-spam).
- [ ] Accessibility pass on public sections.

---

## Schema (Phase 0 target)

```
businesses      id, user_id(fk auth.users), name, slug(unique), logo, theme(jsonb), published(bool), created_at
pages           id, business_id(fk), title, published(bool), created_at
page_sections   id, page_id(fk), type, position(int), config(jsonb), section_version(int)
rooms           id, business_id(fk), name, slug, description, price, capacity, featured, cover_image, created_at
                unique(business_id, slug)
room_images     id, room_id(fk), image_url, position(int)
amenities       id, business_id(fk), name, icon
room_amenities  room_id(fk), amenity_id(fk)  — pk(room_id, amenity_id)
bookings        id, business_id(fk), room_id(fk), guest_name, email, phone, check_in, check_out, status, created_at
gallery         id, business_id(fk), image_url, category
```

RLS pattern per table:
- owner policy: `USING (business_id IN (select id from businesses where user_id = auth.uid()))` — full CRUD.
- anon read policy: `FOR SELECT USING (business_id IN (select id from businesses where published = true))` + own published gate.

---

## Deferred (post-MVP, original Phase 2/3)

Custom domains, availability engine, analytics, AI generator, email notifications, Google Maps/Reviews, multi-language, online check-in, staff accounts, QR check-in, loyalty, coupons, dynamic pricing. **Payments/Stripe explicitly out of scope.**

## Notes

- Supabase MCP connector not authorized this session. To let migrations run directly from here, authorize it via `/mcp` in an interactive terminal or claude.ai connector settings. Otherwise apply SQL via Supabase dashboard SQL editor.
- Cloudinary creds pending — Phase 2 image work blocks on them, but Phase 0/1 do not.
- Pre-existing high-severity npm audit warnings are dev-only (eslint transitive `brace-expansion`) plus one Next.js turbopack-middleware advisory. Not introduced by new deps; `audit fix --force` breaks eslint to v10 — leave for now.
