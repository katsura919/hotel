import { SettingsForm } from "@/app/dashboard/settings/settings-form"
import type { Theme } from "@/app/dashboard/settings/actions"
import { getCurrentBusiness } from "@/lib/queries/business"

export default async function SettingsPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Manage your hotel details, theme, and publishing.
        </p>
      </div>
      <SettingsForm
        defaults={{
          name: business.name,
          slug: business.slug,
          logo: business.logo ?? "",
          published: business.published,
          tagline: business.tagline ?? "",
          description: business.description ?? "",
          hero_image: business.hero_image ?? "",
          address: business.address ?? "",
          phone: business.phone ?? "",
          email: business.email ?? "",
          theme: (business.theme ?? {}) as Partial<Theme>,
        }}
      />
    </div>
  )
}
