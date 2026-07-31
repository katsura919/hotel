"use client"

import { CldUploadWidget } from "next-cloudinary"
import { ImagePlus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

type Props = {
  value: string
  onChange: (url: string) => void
}

// Single-image picker. Uses the Cloudinary upload widget when configured;
// otherwise falls back to a plain URL field so the form still works.
export function ImageUpload({ value, onChange }: Props) {
  const configured = Boolean(CLOUD && PRESET)

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt=""
            className="h-32 w-48 rounded-md border object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="bg-background absolute -top-2 -right-2 rounded-full border p-1 shadow-sm"
            aria-label="Remove image"
          >
            <X className="size-3" />
          </button>
        </div>
      ) : configured ? (
        <CldUploadWidget
          uploadPreset={PRESET}
          onSuccess={(result) => {
            if (result.info && typeof result.info === "object") {
              onChange((result.info as { secure_url: string }).secure_url)
            }
          }}
        >
          {({ open }) => (
            <Button type="button" variant="outline" onClick={() => open()}>
              <ImagePlus className="size-4" /> Upload image
            </Button>
          )}
        </CldUploadWidget>
      ) : (
        <Input
          type="url"
          placeholder="https://image-url… (Cloudinary not configured)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  )
}
