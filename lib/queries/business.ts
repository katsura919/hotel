import { createClient } from "@/lib/supabase/server"

export type Business = {
  id: string
  user_id: string
  name: string
  slug: string
  logo: string | null
  theme: Record<string, unknown>
  published: boolean
  created_at: string
  tagline: string | null
  description: string | null
  hero_image: string | null
  address: string | null
  phone: string | null
  email: string | null
}

// Returns the business owned by the current auth user, or null.
// RLS guarantees a user can only read their own row here.
export async function getCurrentBusiness(): Promise<Business | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle()

  return data as Business | null
}
