export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
  "Checked Out",
  "Cancelled",
] as const

export type BookingStatus = (typeof BOOKING_STATUSES)[number]
