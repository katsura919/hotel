import Link from "next/link"
import { redirect } from "next/navigation"

import { logout } from "@/app/(auth)/actions"
import { DashboardNav } from "@/app/dashboard/nav"
import { Button } from "@/components/ui/button"
import { getCurrentBusiness } from "@/lib/queries/business"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Proxy already enforced auth. Here we require an onboarded business.
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  return (
    <div className="grid min-h-svh grid-cols-[16rem_1fr]">
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border flex flex-col border-r">
        <div className="border-sidebar-border border-b p-4">
          <p className="truncate font-semibold">{business.name}</p>
          <Link
            href={`/${business.slug}`}
            target="_blank"
            className="text-muted-foreground text-xs hover:underline"
          >
            /{business.slug}
          </Link>
        </div>
        <div className="flex-1">
          <DashboardNav />
        </div>
        <form action={logout} className="border-sidebar-border border-t p-3">
          <Button type="submit" variant="ghost" className="w-full justify-start">
            Log out
          </Button>
        </form>
      </aside>
      <main className="bg-background overflow-auto">
        <div className="mx-auto max-w-6xl p-6">{children}</div>
      </main>
    </div>
  )
}
