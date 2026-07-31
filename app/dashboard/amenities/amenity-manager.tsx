"use client"

import { Plus, X } from "lucide-react"
import { useActionState, useRef, useTransition } from "react"

import {
  createAmenity,
  deleteAmenity,
} from "@/app/dashboard/amenities/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Amenity = { id: string; name: string; icon: string | null }

export function AmenityManager({ amenities }: { amenities: Amenity[] }) {
  const [state, formAction] = useActionState(createAmenity, {})
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  return (
    <div className="space-y-6">
      <form
        ref={formRef}
        action={(fd) => {
          formAction(fd)
          formRef.current?.reset()
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm font-medium">
            Amenity
          </label>
          <Input id="name" name="name" placeholder="Free WiFi" required />
        </div>
        <div className="space-y-1">
          <label htmlFor="icon" className="text-sm font-medium">
            Icon <span className="text-muted-foreground">(optional)</span>
          </label>
          <Input id="icon" name="icon" placeholder="wifi or 📶" className="w-32" />
        </div>
        <Button type="submit">
          <Plus className="size-4" /> Add
        </Button>
      </form>
      {state.error && <p className="text-destructive text-sm">{state.error}</p>}

      {amenities.length === 0 ? (
        <p className="text-muted-foreground text-sm">No amenities yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {amenities.map((a) => (
            <Badge
              key={a.id}
              variant="outline"
              className="gap-1.5 py-1.5 pr-1.5 pl-3 text-sm"
            >
              {a.icon && <span>{a.icon}</span>}
              {a.name}
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(() => deleteAmenity(a.id))
                }
                className="hover:bg-muted rounded-full p-0.5"
                aria-label={`Remove ${a.name}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
