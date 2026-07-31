import { Quote } from "lucide-react"

import { Reveal } from "@/components/sections/reveal"
import { SectionHeading } from "@/components/sections/section-heading"

type Testimonial = { author: string; quote: string }

type Props = {
  title: string
  items: Testimonial[]
}

export function Testimonials({ title, items }: Props) {
  if (items.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <SectionHeading title={title} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t, i) => (
          <Reveal
            key={i}
            delay={i * 0.08}
            className="bg-background flex flex-col p-6 shadow-sm ring-1 ring-black/5"
            style={{ borderRadius: "var(--hotel-radius)" }}
          >
            <Quote
              className="size-7 opacity-30"
              style={{ color: "var(--hotel-accent)" }}
            />
            <blockquote className="mt-3 flex-1 leading-relaxed text-pretty">
              {t.quote}
            </blockquote>
            <figcaption className="mt-5 text-sm font-semibold">
              {t.author}
            </figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
