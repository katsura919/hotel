"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"

import type { RoomFormState } from "@/app/dashboard/rooms/actions"
import { ImageUpload } from "@/components/image-upload"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { roomSchema, type RoomInput } from "@/lib/validations/room"

type Props = {
  action: (formData: FormData) => Promise<RoomFormState>
  defaultValues?: Partial<RoomInput>
  submitLabel: string
}

export function RoomForm({ action, defaultValues, submitLabel }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string>()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RoomInput>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      capacity: 1,
      featured: false,
      cover_image: "",
      ...defaultValues,
    },
  })

  function onSubmit(values: RoomInput) {
    setServerError(undefined)
    const fd = new FormData()
    fd.set("name", values.name)
    fd.set("description", values.description ?? "")
    fd.set("price", String(values.price))
    fd.set("capacity", String(values.capacity))
    fd.set("featured", values.featured ? "true" : "false")
    fd.set("cover_image", values.cover_image ?? "")

    startTransition(async () => {
      const res = await action(fd)
      if (res?.error) setServerError(res.error)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Room name</Label>
        <Input id="name" {...register("name")} placeholder="Ocean View Suite" />
        {errors.name && (
          <p className="text-destructive text-sm">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price (per night)</Label>
          <Input id="price" type="number" step="0.01" {...register("price")} />
          {errors.price && (
            <p className="text-destructive text-sm">{errors.price.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacity (guests)</Label>
          <Input id="capacity" type="number" {...register("capacity")} />
          {errors.capacity && (
            <p className="text-destructive text-sm">
              {errors.capacity.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={5} {...register("description")} />
      </div>

      <div className="space-y-2">
        <Label>Cover image</Label>
        <Controller
          control={control}
          name="cover_image"
          render={({ field }) => (
            <ImageUpload
              value={field.value ?? ""}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      <Controller
        control={control}
        name="featured"
        render={({ field }) => (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={field.value}
              onCheckedChange={(v) => field.onChange(Boolean(v))}
            />
            Feature this room on the landing page
          </label>
        )}
      />

      {serverError && <p className="text-destructive text-sm">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/rooms")}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
