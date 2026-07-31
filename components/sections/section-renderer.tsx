import { About } from "@/components/sections/about"
import { Amenities } from "@/components/sections/amenities"
import { Contact } from "@/components/sections/contact"
import { FeaturedRooms } from "@/components/sections/featured-rooms"
import { Footer } from "@/components/sections/footer"
import { Gallery } from "@/components/sections/gallery"
import { Hero } from "@/components/sections/hero"
import { Testimonials } from "@/components/sections/testimonials"
import type { Business } from "@/lib/queries/business"
import type { PublicRoom } from "@/lib/queries/public"
import {
  parseTestimonialLines,
  type SectionConfig,
  type SectionType,
} from "@/lib/sections/registry"

export type HotelData = {
  slug: string
  business: Business
  rooms: PublicRoom[]
  amenities: { id: string; name: string; icon: string | null }[]
  gallery: { id: string; image_url: string; category: string | null }[]
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.length > 0 ? v : fallback
}

// Shown in the builder when a dynamic section has no CMS data to display.
// On the live site these sections simply render nothing.
function EditorPlaceholder({
  label,
  hint,
}: {
  label: string
  hint: string
}) {
  return (
    <div className="border-y bg-neutral-50 px-6 py-16 text-center">
      <p className="text-sm font-medium text-neutral-700">{label}</p>
      <p className="mt-1 text-sm text-neutral-500">{hint}</p>
    </div>
  )
}

export function SectionRenderer({
  type,
  config,
  data,
  editor = false,
}: {
  type: SectionType
  config: SectionConfig
  data: HotelData
  editor?: boolean
}) {
  const { business, slug } = data

  switch (type) {
    case "hero":
      return (
        <Hero
          title={str(config.title, business.name)}
          subtitle={str(config.subtitle) || business.tagline}
          image={str(config.image) || business.hero_image}
          bookHref={`/${slug}/book`}
        />
      )
    case "about":
      return (
        <About
          title={str(config.title, `About ${business.name}`)}
          description={str(config.description, business.description ?? "")}
          image={str(config.image) || business.logo}
        />
      )
    case "featured_rooms": {
      const featuredOnly = config.featuredOnly !== false
      const limit = Number(config.limit) > 0 ? Number(config.limit) : 3
      let rooms = data.rooms
      if (featuredOnly) {
        const f = rooms.filter((r) => r.featured)
        if (f.length > 0) rooms = f
      }
      rooms = rooms.slice(0, limit)
      if (rooms.length === 0) {
        return editor ? (
          <EditorPlaceholder
            label="Featured Rooms"
            hint="No rooms yet — add rooms in the Rooms page. Mark some as Featured to control what shows here."
          />
        ) : null
      }
      return <FeaturedRooms rooms={rooms} slug={slug} title={str(config.title, "Our Rooms")} />
    }
    case "amenities":
      if (data.amenities.length === 0) {
        return editor ? (
          <EditorPlaceholder
            label="Amenities"
            hint="No amenities yet — add them in the Amenities page."
          />
        ) : null
      }
      return <Amenities amenities={data.amenities} title={str(config.title, "Amenities")} />
    case "gallery":
      if (data.gallery.length === 0) {
        return editor ? (
          <EditorPlaceholder
            label="Gallery"
            hint="No photos yet — upload them in the Gallery page."
          />
        ) : null
      }
      return <Gallery items={data.gallery} title={str(config.title, "Gallery")} />
    case "testimonials": {
      const items = parseTestimonialLines(str(config.lines))
      if (items.length === 0) {
        return editor ? (
          <EditorPlaceholder
            label="Testimonials"
            hint="Add testimonials in the inspector — one per line, format: Author :: quote."
          />
        ) : null
      }
      return <Testimonials title={str(config.title, "What guests say")} items={items} />
    }
    case "contact":
      if (!business.address && !business.phone && !business.email) {
        return editor ? (
          <EditorPlaceholder
            label="Contact"
            hint="No contact info yet — add address, phone, or email in Settings."
          />
        ) : null
      }
      return (
        <Contact
          title={str(config.title, "Contact")}
          address={business.address}
          phone={business.phone}
          email={business.email}
        />
      )
    case "footer":
      return <Footer name={str(config.text, business.name)} />
    default:
      return null
  }
}
