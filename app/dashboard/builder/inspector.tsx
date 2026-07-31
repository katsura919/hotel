"use client"

import { ImageUpload } from "@/components/image-upload"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  SECTION_DEFS,
  type SectionConfig,
  type SectionType,
} from "@/lib/sections/registry"

type Props = {
  type: SectionType
  config: SectionConfig
  onChange: (config: SectionConfig) => void
}

export function Inspector({ type, config, onChange }: Props) {
  const def = SECTION_DEFS[type]

  function set(name: string, value: unknown) {
    onChange({ ...config, [name]: value })
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold">{def.label}</p>
        {def.dynamic && (
          <p className="text-muted-foreground text-xs">
            Content comes from your CMS data.
          </p>
        )}
      </div>

      {def.fields.map((field) => {
        const value = config[field.name]
        const id = `field-${field.name}`
        return (
          <div key={field.name} className="space-y-1.5">
            {field.type !== "boolean" && (
              <Label htmlFor={id}>{field.label}</Label>
            )}
            {field.type === "text" && (
              <Input
                id={id}
                value={String(value ?? "")}
                onChange={(e) => set(field.name, e.target.value)}
              />
            )}
            {field.type === "textarea" && (
              <Textarea
                id={id}
                rows={4}
                value={String(value ?? "")}
                onChange={(e) => set(field.name, e.target.value)}
              />
            )}
            {field.type === "lines" && (
              <Textarea
                id={id}
                rows={4}
                value={String(value ?? "")}
                onChange={(e) => set(field.name, e.target.value)}
                placeholder="Jane Doe :: Wonderful stay!"
              />
            )}
            {field.type === "number" && (
              <Input
                id={id}
                type="number"
                value={String(value ?? "")}
                onChange={(e) => set(field.name, Number(e.target.value))}
              />
            )}
            {field.type === "color" && (
              <Input
                id={id}
                type="color"
                value={String(value ?? "#000000")}
                onChange={(e) => set(field.name, e.target.value)}
                className="h-9 w-14 p-1"
              />
            )}
            {field.type === "image" && (
              <ImageUpload
                value={String(value ?? "")}
                onChange={(url) => set(field.name, url)}
              />
            )}
            {field.type === "boolean" && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={Boolean(value)}
                  onCheckedChange={(v) => set(field.name, Boolean(v))}
                />
                {field.label}
              </label>
            )}
            {field.help && (
              <p className="text-muted-foreground text-xs">{field.help}</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
