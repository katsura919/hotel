"use client"

import { useTransition } from "react"

import {
  BOOKING_STATUSES,
  type BookingStatus,
} from "@/app/dashboard/bookings/constants"
import { updateBookingStatus } from "@/app/dashboard/bookings/actions"

export function StatusSelect({
  id,
  status,
}: {
  id: string
  status: BookingStatus
}) {
  const [pending, startTransition] = useTransition()

  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) =>
        startTransition(() =>
          updateBookingStatus(id, e.target.value as BookingStatus),
        )
      }
      className="border-input bg-background h-8 rounded-md border px-2 text-sm"
    >
      {BOOKING_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  )
}
