"use client"

import { X } from "lucide-react"
import { useState, useTransition } from "react"

import {
  addGalleryImage,
  deleteGalleryImage,
} from "@/app/dashboard/gallery/actions"
import { GALLERY_CATEGORIES } from "@/app/dashboard/gallery/constants"
import { ImageUpload } from "@/components/image-upload"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type Item = { id: string; image_url: string; category: string | null }

export function GalleryManager({ items }: { items: Item[] }) {
  const [url, setUrl] = useState("")
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0])
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  function add() {
    setError(undefined)
    const fd = new FormData()
    fd.set("image_url", url)
    fd.set("category", category)
    startTransition(async () => {
      const res = await addGalleryImage({}, fd)
      if (res?.error) setError(res.error)
      else setUrl("")
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
        <div className="space-y-1">
          <span className="text-sm font-medium">Image</span>
          <ImageUpload value={url} onChange={setUrl} />
        </div>
        <div className="space-y-1">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <Button type="button" disabled={!url || pending} onClick={add}>
          Add to gallery
        </Button>
      </div>
      {error && <p className="text-destructive text-sm">{error}</p>}

      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">No photos yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url}
                alt=""
                className="aspect-square w-full rounded-md border object-cover"
              />
              {item.category && (
                <Badge
                  variant="secondary"
                  className="absolute bottom-1 left-1 text-xs"
                >
                  {item.category}
                </Badge>
              )}
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(() => deleteGalleryImage(item.id))
                }
                className="bg-background absolute top-1 right-1 rounded-full border p-1 opacity-0 shadow-sm transition group-hover:opacity-100"
                aria-label="Delete photo"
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
