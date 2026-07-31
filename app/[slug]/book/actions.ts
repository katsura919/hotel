"use server"

import { z } from "zod"

import { getPublicBusiness } from "@/lib/queries/public"
import { createClient } from "@/lib/supabase/server"

const bookingSchema = z
  .object({
    room_id: z.string().uuid("Select a room."),
    guest_name: z.string().trim().min(2, "Enter your name."),
    email: z.email("Enter a valid email."),
    phone: z.string().trim().optional().or(z.literal("")),
    check_in: z.string().min(1, "Select a check-in date."),
    check_out: z.string().min(1, "Select a check-out date."),
  })
  .refine((d) => d.check_out > d.check_in, {
    message: "Check-out must be after check-in.",
    path: ["check_out"],
  })

export type BookingState = { error?: string; success?: boolean }

export async function requestBooking(
  slug: string,
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  // Honeypot: bots fill this hidden field. Pretend success, insert nothing.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { success: true }
  }

  const parsed = bookingSchema.safeParse({
    room_id: formData.get("room_id"),
    guest_name: formData.get("guest_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    check_in: formData.get("check_in"),
    check_out: formData.get("check_out"),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const business = await getPublicBusiness(slug)
  if (!business) return { error: "This hotel is not available." }

  const supabase = await createClient()

  // Confirm the room belongs to this (published) business before inserting.
  const { data: room } = await supabase
    .from("rooms")
    .select("id")
    .eq("id", parsed.data.room_id)
    .eq("business_id", business.id)
    .maybeSingle()
  if (!room) return { error: "That room is not available." }

  const { error } = await supabase.from("bookings").insert({
    business_id: business.id,
    room_id: parsed.data.room_id,
    guest_name: parsed.data.guest_name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    check_in: parsed.data.check_in,
    check_out: parsed.data.check_out,
    status: "Pending",
  })
  if (error) return { error: error.message }

  return { success: true }
}
