import { Pencil, Plus } from "lucide-react"
import Link from "next/link"

import { DeleteRoomButton } from "@/app/dashboard/rooms/delete-room-button"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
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

export default async function RoomsPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, name, price, capacity, featured, cover_image")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Rooms</h1>
          <p className="text-muted-foreground text-sm">
            Manage the rooms guests can browse and book.
          </p>
        </div>
        <Link href="/dashboard/rooms/new" className={buttonVariants()}>
          <Plus className="size-4" /> New room
        </Link>
      </div>

      {!rooms || rooms.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground text-sm">
            No rooms yet. Add your first room to get started.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead />
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rooms.map((room) => (
                <TableRow key={room.id}>
                  <TableCell className="flex items-center gap-3 font-medium">
                    {room.cover_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={room.cover_image}
                        alt=""
                        className="size-10 rounded object-cover"
                      />
                    ) : (
                      <div className="bg-muted size-10 rounded" />
                    )}
                    {room.name}
                  </TableCell>
                  <TableCell>${Number(room.price).toFixed(2)}</TableCell>
                  <TableCell>{room.capacity} guests</TableCell>
                  <TableCell>
                    {room.featured && <Badge variant="secondary">Featured</Badge>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/dashboard/rooms/${room.id}`}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "icon-sm",
                        })}
                        aria-label={`Edit ${room.name}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                      <DeleteRoomButton id={room.id} name={room.name} />
                    </div>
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
