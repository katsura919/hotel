import { Reveal } from "@/components/sections/reveal"

type Props = {
  title: string
  description: string
  image: string | null
}

export function About({ title, description, image }: Props) {
  const heading = (
    <>
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <div
        className="mt-4 h-1 w-12 rounded-full"
        style={{ background: "var(--hotel-accent)" }}
      />
      <p className="text-muted-foreground mt-6 leading-relaxed whitespace-pre-line">
        {description}
      </p>
    </>
  )

  if (!image) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-16 text-center sm:py-24">
        <Reveal className="[&_div]:mx-auto">{heading}</Reveal>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
        <Reveal>{heading}</Reveal>
        <Reveal delay={0.1} className="order-first md:order-last">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt=""
            className="aspect-[4/3] w-full object-cover shadow-lg"
            style={{ borderRadius: "var(--hotel-radius)" }}
          />
        </Reveal>
      </div>
    </section>
  )
}
