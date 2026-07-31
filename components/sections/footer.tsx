export function Footer({ name }: { name: string }) {
  return (
    <footer
      className="text-white/80"
      style={{ background: "var(--hotel-primary)" }}
    >
      <div className="mx-auto max-w-6xl px-6 py-14 text-center">
        <p className="text-xl font-semibold tracking-tight text-white">{name}</p>
        <div
          className="mx-auto mt-5 h-px w-full max-w-xs"
          style={{ background: "rgba(255,255,255,0.15)" }}
        />
        <p className="mt-5 text-sm">
          © {new Date().getFullYear()} {name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
