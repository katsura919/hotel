import { createRoom } from "@/app/dashboard/rooms/actions"
import { RoomForm } from "@/app/dashboard/rooms/room-form"

export default function NewRoomPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New room</h1>
      <RoomForm action={createRoom} submitLabel="Create room" />
    </div>
  )
}
