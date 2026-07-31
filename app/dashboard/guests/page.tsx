import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

type Guest = {
  name: string
  email: string
  phone: string | null
  bookings: number
  lastStay: string
}

export default async function GuestsPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data } = await supabase
    .from("bookings")
    .select("guest_name, email, phone, check_in")
    .eq("business_id", business.id)
    .order("check_in", { ascending: false })

  // Guests are derived from bookings, deduped by email.
  const map = new Map<string, Guest>()
  for (const b of data ?? []) {
    const key = b.email.toLowerCase()
    const existing = map.get(key)
    if (existing) {
      existing.bookings += 1
    } else {
      map.set(key, {
        name: b.guest_name,
        email: b.email,
        phone: b.phone,
        bookings: 1,
        lastStay: b.check_in,
      })
    }
  }
  const guests = [...map.values()]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Guests</h1>
        <p className="text-muted-foreground text-sm">
          Everyone who has requested a booking.
        </p>
      </div>

      {guests.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground text-sm">No guests yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Bookings</TableHead>
                <TableHead>Last stay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {guests.map((g) => (
                <TableRow key={g.email}>
                  <TableCell className="font-medium">{g.name}</TableCell>
                  <TableCell>{g.email}</TableCell>
                  <TableCell>{g.phone ?? "—"}</TableCell>
                  <TableCell>{g.bookings}</TableCell>
                  <TableCell>{g.lastStay}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
