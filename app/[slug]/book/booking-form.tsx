"use client"

import Link from "next/link"
import { useActionState } from "react"

import type { BookingState } from "@/app/[slug]/book/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Room = { id: string; name: string; slug: string; price: number }

type Props = {
  slug: string
  hotelName: string
  rooms: Room[]
  preselectRoomSlug?: string
  action: (prev: BookingState, formData: FormData) => Promise<BookingState>
}

export function BookingForm({
  slug,
  hotelName,
  rooms,
  preselectRoomSlug,
  action,
}: Props) {
  const [state, formAction, pending] = useActionState(action, {})

  if (state.success) {
    return (
      <div
        className="border p-8 text-center"
        style={{ borderRadius: "var(--hotel-radius)" }}
      >
        <h2 className="text-xl font-semibold">Booking requested 🎉</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Thanks — {hotelName} will confirm your request by email shortly.
        </p>
        <Link
          href={`/${slug}`}
          className="mt-6 inline-block text-sm underline"
        >
          Back to {hotelName}
        </Link>
      </div>
    )
  }

  const preselected = rooms.find((r) => r.slug === preselectRoomSlug)

  return (
    <form action={formAction} className="space-y-5">
      {/* Honeypot — hidden from users, catches bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      <div className="space-y-2">
        <Label htmlFor="room_id">Room</Label>
        <select
          id="room_id"
          name="room_id"
          defaultValue={preselected?.id ?? ""}
          required
          className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
        >
          <option value="" disabled>
            Select a room…
          </option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — ${Number(r.price).toFixed(0)}/night
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="check_in">Check in</Label>
          <Input id="check_in" name="check_in" type="date" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="check_out">Check out</Label>
          <Input id="check_out" name="check_out" type="date" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="guest_name">Full name</Label>
        <Input id="guest_name" name="guest_name" required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input id="phone" name="phone" type="tel" />
        </div>
      </div>

      {state.error && <p className="text-destructive text-sm">{state.error}</p>}

      <Button
        type="submit"
        disabled={pending}
        className="w-full text-white"
        style={{ background: "var(--hotel-accent)" }}
      >
        {pending ? "Submitting…" : "Request Booking"}
      </Button>
    </form>
  )
}
