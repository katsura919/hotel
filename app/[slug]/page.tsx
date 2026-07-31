import { notFound } from "next/navigation"

import { About } from "@/components/sections/about"
import { Amenities } from "@/components/sections/amenities"
import { Contact } from "@/components/sections/contact"
import { FeaturedRooms } from "@/components/sections/featured-rooms"
import { Footer } from "@/components/sections/footer"
import { Gallery } from "@/components/sections/gallery"
import { Hero } from "@/components/sections/hero"
import {
  SectionRenderer,
  type HotelData,
} from "@/components/sections/section-renderer"
import {
  getPublicAmenities,
  getPublicBusiness,
  getPublicGallery,
  getPublicRooms,
  getPublicSections,
} from "@/lib/queries/public"
import type { SectionType } from "@/lib/sections/registry"
import { themeToStyle, type HotelTheme } from "@/lib/theme"

export default async function HotelLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const business = await getPublicBusiness(slug)
  if (!business) notFound()

  const [rooms, amenities, gallery, sections] = await Promise.all([
    getPublicRooms(business.id),
    getPublicAmenities(business.id),
    getPublicGallery(business.id),
    getPublicSections(business.id),
  ])

  const data: HotelData = { slug, business, rooms, amenities, gallery }

  return (
    <div style={themeToStyle(business.theme as HotelTheme)}>
      {sections.length > 0 ? (
        sections.map((s) => (
          <SectionRenderer
            key={s.id}
            type={s.type as SectionType}
            config={s.config}
            data={data}
          />
        ))
      ) : (
        // Fallback layout when the page has no builder sections yet.
        <>
          <Hero
            title={business.name}
            subtitle={business.tagline}
            image={business.hero_image}
            bookHref={`/${slug}/book`}
          />
          {business.description && (
            <About
              title={`About ${business.name}`}
              description={business.description}
              image={business.logo}
            />
          )}
          <FeaturedRooms
            rooms={rooms.filter((r) => r.featured).length > 0 ? rooms.filter((r) => r.featured) : rooms}
            slug={slug}
          />
          <Amenities amenities={amenities} />
          <Gallery items={gallery} />
          <Contact
            address={business.address}
            phone={business.phone}
            email={business.email}
          />
          <Footer name={business.name} />
        </>
      )}
    </div>
  )
}
