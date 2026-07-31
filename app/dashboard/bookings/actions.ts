"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import {
  BOOKING_STATUSES,
  type BookingStatus,
} from "@/app/dashboard/bookings/constants"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export async function updateBookingStatus(id: string, status: BookingStatus) {
  if (!BOOKING_STATUSES.includes(status)) return
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .eq("business_id", business.id)

  revalidatePath("/dashboard/bookings")
}
