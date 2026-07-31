import { Mail, MapPin, Phone } from "lucide-react"

import { Reveal } from "@/components/sections/reveal"
import { SectionHeading } from "@/components/sections/section-heading"

type Props = {
  address: string | null
  phone: string | null
  email: string | null
  title?: string
}

export function Contact({ address, phone, email, title = "Contact" }: Props) {
  if (!address && !phone && !email) return null

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <SectionHeading title={title} />
      <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-3">
        {address && (
          <ContactItem icon={<MapPin className="size-5" />} label="Address" delay={0}>
            {address}
          </ContactItem>
        )}
        {phone && (
          <ContactItem icon={<Phone className="size-5" />} label="Phone" delay={0.08}>
            <a href={`tel:${phone}`} className="hover:underline">
              {phone}
            </a>
          </ContactItem>
        )}
        {email && (
          <ContactItem icon={<Mail className="size-5" />} label="Email" delay={0.16}>
            <a href={`mailto:${email}`} className="break-all hover:underline">
              {email}
            </a>
          </ContactItem>
        )}
      </div>
    </section>
  )
}

function ContactItem({
  icon,
  label,
  children,
  delay,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
  delay: number
}) {
  return (
    <Reveal
      delay={delay}
      className="bg-background flex flex-col items-center gap-3 p-6 text-center shadow-sm ring-1 ring-black/5"
      style={{ borderRadius: "var(--hotel-radius)" }}
    >
      <span
        className="flex size-11 items-center justify-center"
        style={{
          background: "color-mix(in oklab, var(--hotel-accent) 15%, transparent)",
          color: "var(--hotel-accent)",
          borderRadius: "var(--hotel-radius)",
        }}
      >
        {icon}
      </span>
      <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        {label}
      </span>
      <span className="text-sm font-medium">{children}</span>
    </Reveal>
  )
}
