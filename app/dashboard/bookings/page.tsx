import { StatusSelect } from "@/app/dashboard/bookings/status-select"
import type { BookingStatus } from "@/app/dashboard/bookings/constants"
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

type BookingRow = {
  id: string
  guest_name: string
  email: string
  check_in: string
  check_out: string
  status: BookingStatus
  rooms: { name: string } | null
}

export default async function BookingsPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data } = await supabase
    .from("bookings")
    .select("id, guest_name, email, check_in, check_out, status, rooms(name)")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })

  const bookings = (data ?? []) as unknown as BookingRow[]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Bookings</h1>
        <p className="text-muted-foreground text-sm">
          Booking requests from your landing page.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground text-sm">No bookings yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Check in</TableHead>
                <TableHead>Check out</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <div className="font-medium">{b.guest_name}</div>
                    <div className="text-muted-foreground text-xs">
                      {b.email}
                    </div>
                  </TableCell>
                  <TableCell>{b.rooms?.name ?? "—"}</TableCell>
                  <TableCell>{b.check_in}</TableCell>
                  <TableCell>{b.check_out}</TableCell>
                  <TableCell>
                    <StatusSelect id={b.id} status={b.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
