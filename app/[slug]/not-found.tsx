import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export default function HotelNotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold">Hotel not found</h1>
      <p className="text-muted-foreground max-w-sm">
        This page doesn&apos;t exist or hasn&apos;t been published yet.
      </p>
      <Link href="/" className={buttonVariants({ variant: "outline" })}>
        Go home
      </Link>
    </main>
  )
}
