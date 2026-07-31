import { redirect } from "next/navigation"

import { OnboardingForm } from "@/app/onboarding/onboarding-form"
import { getCurrentBusiness } from "@/lib/queries/business"

export default async function OnboardingPage() {
  // Already onboarded → straight to the dashboard.
  const business = await getCurrentBusiness()
  if (business) redirect("/dashboard")

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <OnboardingForm />
    </main>
  )
}
