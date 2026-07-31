"use client"

import { X } from "lucide-react"
import { useState, useTransition } from "react"

import {
  addRoomImage,
  deleteRoomImage,
  toggleRoomAmenity,
} from "@/app/dashboard/rooms/[id]/room-relations-actions"
import { ImageUpload } from "@/components/image-upload"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

type Amenity = { id: string; name: string; icon: string | null }
type RoomImage = { id: string; image_url: string }

export function RoomAmenities({
  roomId,
  amenities,
  selectedIds,
}: {
  roomId: string
  amenities: Amenity[]
  selectedIds: string[]
}) {
  const [pending, startTransition] = useTransition()
  const selected = new Set(selectedIds)

  if (amenities.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No amenities defined yet. Add some on the Amenities page first.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap gap-3">
      {amenities.map((a) => (
        <label key={a.id} className="flex items-center gap-2 text-sm">
          <Checkbox
            defaultChecked={selected.has(a.id)}
            disabled={pending}
            onCheckedChange={(v) =>
              startTransition(() =>
                toggleRoomAmenity(roomId, a.id, Boolean(v)),
              )
            }
          />
          {a.icon && <span>{a.icon}</span>}
          {a.name}
        </label>
      ))}
    </div>
  )
}

export function RoomImages({
  roomId,
  images,
}: {
  roomId: string
  images: RoomImage[]
}) {
  const [url, setUrl] = useState("")
  const [pending, startTransition] = useTransition()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <ImageUpload value={url} onChange={setUrl} />
        <Button
          type="button"
          disabled={!url || pending}
          onClick={() =>
            startTransition(async () => {
              await addRoomImage(roomId, url)
              setUrl("")
            })
          }
        >
          Add image
        </Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.image_url}
                alt=""
                className="aspect-square w-full rounded-md border object-cover"
              />
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(() => deleteRoomImage(roomId, img.id))
                }
                className="bg-background absolute top-1 right-1 rounded-full border p-1 opacity-0 shadow-sm transition group-hover:opacity-100"
                aria-label="Delete image"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
