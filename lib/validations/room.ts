import { z } from "zod"

export const roomSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Price cannot be negative."),
  capacity: z.coerce.number().int().min(1, "At least 1 guest.").max(50),
  featured: z.boolean().default(false),
  cover_image: z.string().url().optional().or(z.literal("")),
})

export type RoomInput = z.input<typeof roomSchema>
export type RoomValues = z.output<typeof roomSchema>
