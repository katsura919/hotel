"use client"

import { useActionState } from "react"

import {
  updateSettings,
  type Theme,
} from "@/app/dashboard/settings/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  defaults: {
    name: string
    slug: string
    logo: string
    published: boolean
    tagline: string
    description: string
    hero_image: string
    address: string
    phone: string
    email: string
    theme: Partial<Theme>
  }
}

export function SettingsForm({ defaults }: Props) {
  const [state, formAction, pending] = useActionState(updateSettings, {})
  const t = defaults.theme

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Hotel details</CardTitle>
          <CardDescription>Basic information and public URL.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Hotel name</Label>
            <Input id="name" name="name" defaultValue={defaults.name} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Public URL</Label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground text-sm">domain.com/</span>
              <Input id="slug" name="slug" defaultValue={defaults.slug} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo">Logo URL</Label>
            <Input id="logo" name="logo" defaultValue={defaults.logo} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              name="tagline"
              defaultValue={defaults.tagline}
              placeholder="Your beachfront escape"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hero_image">Hero image URL</Label>
            <Input
              id="hero_image"
              name="hero_image"
              defaultValue={defaults.hero_image}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">About / description</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={defaults.description}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
          <CardDescription>Shown in the contact section.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" defaultValue={defaults.address} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" defaultValue={defaults.phone} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={defaults.email}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>
            Colors and styles the landing page inherits.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <ColorField name="primaryColor" label="Primary" value={t.primaryColor ?? "#0f172a"} />
          <ColorField name="secondaryColor" label="Secondary" value={t.secondaryColor ?? "#64748b"} />
          <ColorField name="accentColor" label="Accent" value={t.accentColor ?? "#f59e0b"} />
          <div className="space-y-2">
            <Label htmlFor="borderRadius">Border radius</Label>
            <Input id="borderRadius" name="borderRadius" defaultValue={t.borderRadius ?? "0.5rem"} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fontFamily">Font family</Label>
            <Input id="fontFamily" name="fontFamily" defaultValue={t.fontFamily ?? "sans"} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buttonStyle">Button style</Label>
            <Input id="buttonStyle" name="buttonStyle" defaultValue={t.buttonStyle ?? "solid"} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Publishing</CardTitle>
          <CardDescription>
            When published, your landing page is publicly visible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="published" defaultChecked={defaults.published} />
            Publish landing page
          </label>
        </CardContent>
      </Card>

      {state.error && <p className="text-destructive text-sm">{state.error}</p>}
      {state.message && <p className="text-sm text-green-600">{state.message}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  )
}

function ColorField({
  name,
  label,
  value,
}: {
  name: string
  label: string
  value: string
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={name}
          name={name}
          type="color"
          defaultValue={value}
          className="h-9 w-14 p-1"
        />
        <span className="text-muted-foreground text-sm">{value}</span>
      </div>
    </div>
  )
}
