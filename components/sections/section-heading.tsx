import { Reveal } from "@/components/sections/reveal"

export function SectionHeading({ title }: { title: string }) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <div
        className="mx-auto mt-4 h-1 w-12 rounded-full"
        style={{ background: "var(--hotel-accent)" }}
      />
    </Reveal>
  )
}
