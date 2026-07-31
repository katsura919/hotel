"use client"

import { useActionState, useState } from "react"

import { createBusiness } from "@/app/onboarding/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { slugify } from "@/lib/slug"

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(createBusiness, {})
  const [slug, setSlug] = useState("")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Set up your hotel</CardTitle>
        <CardDescription>
          This creates your workspace and public URL.
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Hotel name</Label>
            <Input
              id="name"
              name="name"
              required
              placeholder="Paradise Resort"
              onChange={(e) => setSlug(slugify(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Public URL</Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground text-sm">domain.com/</span>
              <Input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="paradise-resort"
              />
            </div>
          </div>
          {state.error && (
            <p className="text-destructive text-sm">{state.error}</p>
          )}
        </CardContent>
        <CardFooter className="mt-4">
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Creating…" : "Create hotel"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
