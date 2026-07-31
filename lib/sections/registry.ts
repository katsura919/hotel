// Central definition of every landing-page section the builder can add.
// Drives the Sidebar (addable list), the Inspector (edit fields), and the
// SectionRenderer (how it draws). Config is stored as jsonb per page_section.

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "image"
  | "color"
  | "lines" // multiline "Author :: quote" repeater for testimonials

export type InspectorField = {
  name: string
  label: string
  type: FieldType
  help?: string
}

export type SectionType =
  | "hero"
  | "about"
  | "featured_rooms"
  | "amenities"
  | "gallery"
  | "testimonials"
  | "contact"
  | "footer"

export type SectionConfig = Record<string, unknown>

export type SectionDef = {
  type: SectionType
  label: string
  // Dynamic sections pull live CMS data; the inspector only tweaks options.
  dynamic: boolean
  defaultConfig: SectionConfig
  fields: InspectorField[]
}

export const SECTION_DEFS: Record<SectionType, SectionDef> = {
  hero: {
    type: "hero",
    label: "Hero",
    dynamic: false,
    defaultConfig: { title: "", subtitle: "", image: "" },
    fields: [
      { name: "title", label: "Title", type: "text", help: "Defaults to hotel name if empty." },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "image", label: "Background image", type: "image" },
    ],
  },
  about: {
    type: "about",
    label: "About",
    dynamic: false,
    defaultConfig: { title: "About us", description: "", image: "" },
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
    ],
  },
  featured_rooms: {
    type: "featured_rooms",
    label: "Featured Rooms",
    dynamic: true,
    defaultConfig: { title: "Our Rooms", featuredOnly: true, limit: 3 },
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "featuredOnly", label: "Show featured rooms only", type: "boolean" },
      { name: "limit", label: "Max rooms", type: "number" },
    ],
  },
  amenities: {
    type: "amenities",
    label: "Amenities",
    dynamic: true,
    defaultConfig: { title: "Amenities" },
    fields: [{ name: "title", label: "Title", type: "text" }],
  },
  gallery: {
    type: "gallery",
    label: "Gallery",
    dynamic: true,
    defaultConfig: { title: "Gallery" },
    fields: [{ name: "title", label: "Title", type: "text" }],
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    dynamic: false,
    defaultConfig: { title: "What guests say", lines: "" },
    fields: [
      { name: "title", label: "Title", type: "text" },
      {
        name: "lines",
        label: "Testimonials",
        type: "lines",
        help: "One per line, format: Author :: quote",
      },
    ],
  },
  contact: {
    type: "contact",
    label: "Contact",
    dynamic: true,
    defaultConfig: { title: "Contact" },
    fields: [{ name: "title", label: "Title", type: "text" }],
  },
  footer: {
    type: "footer",
    label: "Footer",
    dynamic: false,
    defaultConfig: { text: "" },
    fields: [
      { name: "text", label: "Footer text", type: "text", help: "Defaults to hotel name." },
    ],
  },
}

export const SECTION_ORDER: SectionType[] = [
  "hero",
  "about",
  "featured_rooms",
  "amenities",
  "gallery",
  "testimonials",
  "contact",
  "footer",
]

// A sensible starter layout for a brand-new page.
export const STARTER_SECTIONS: SectionType[] = [
  "hero",
  "about",
  "featured_rooms",
  "amenities",
  "gallery",
  "contact",
  "footer",
]

// Parses the testimonials "lines" field into structured items.
export function parseTestimonialLines(
  lines: string,
): { author: string; quote: string }[] {
  return String(lines || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [author, ...rest] = l.split("::")
      return { author: author.trim(), quote: rest.join("::").trim() }
    })
    .filter((t) => t.author && t.quote)
}
