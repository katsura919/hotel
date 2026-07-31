import type { CSSProperties } from "react"

export type HotelTheme = {
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  borderRadius?: string
  fontFamily?: string
  buttonStyle?: string
}

// Maps a business theme (jsonb) onto CSS custom properties the public
// section components read. Applied on the page wrapper.
export function themeToStyle(theme: HotelTheme | null | undefined): CSSProperties {
  const t = theme ?? {}
  return {
    "--hotel-primary": t.primaryColor ?? "#0f172a",
    "--hotel-secondary": t.secondaryColor ?? "#64748b",
    "--hotel-accent": t.accentColor ?? "#f59e0b",
    "--hotel-radius": t.borderRadius ?? "0.5rem",
  } as CSSProperties
}
