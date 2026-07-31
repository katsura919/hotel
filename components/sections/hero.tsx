import Link from "next/link"

import { Reveal } from "@/components/sections/reveal"

type Props = {
  title: string
  subtitle: string | null
  image: string | null
  bookHref: string
}

export function Hero({ title, subtitle, image, bookHref }: Props) {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: "var(--hotel-primary)" }}
        />
      )}
      {/* Gradient overlay for legible text over any image */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-white">
        <Reveal>
          <h1 className="text-4xl font-bold tracking-tight drop-shadow-sm sm:text-6xl md:text-7xl">
            {title}
          </h1>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-base text-balance text-white/90 sm:mt-6 sm:text-xl">
              {subtitle}
            </p>
          </Reveal>
        )}
        <Reveal delay={0.2}>
          <Link
            href={bookHref}
            className="mt-8 inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 sm:mt-10"
            style={{
              background: "var(--hotel-accent)",
              borderRadius: "var(--hotel-radius)",
            }}
          >
            Book Now
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
