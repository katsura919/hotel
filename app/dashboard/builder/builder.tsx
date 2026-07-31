"use client"

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ExternalLink, GripVertical, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import {
  saveSections,
  setSitePublished,
  type SavedSection,
} from "@/app/dashboard/builder/actions"
import { Inspector } from "@/app/dashboard/builder/inspector"
import { StaticMotionProvider } from "@/components/sections/reveal"
import {
  SectionRenderer,
  type HotelData,
} from "@/components/sections/section-renderer"
import { Button } from "@/components/ui/button"
import {
  SECTION_DEFS,
  SECTION_ORDER,
  type SectionConfig,
  type SectionType,
} from "@/lib/sections/registry"
import { themeToStyle, type HotelTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"

type EditorSection = { key: string; type: SectionType; config: SectionConfig }

function newKey() {
  return Math.random().toString(36).slice(2)
}

export function Builder({
  data,
  initialSections,
  initialPublished,
}: {
  data: HotelData
  initialSections: EditorSection[]
  initialPublished: boolean
}) {
  const [sections, setSections] = useState<EditorSection[]>(initialSections)
  const [selectedKey, setSelectedKey] = useState<string | null>(
    initialSections[0]?.key ?? null,
  )
  const [published, setPublished] = useState(initialPublished)
  const [dirty, setDirty] = useState(false)
  const [saving, startSaving] = useTransition()
  const [pubPending, startPub] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  const selected = sections.find((s) => s.key === selectedKey) ?? null

  function mutate(next: EditorSection[]) {
    setSections(next)
    setDirty(true)
  }

  function addSection(type: SectionType) {
    const section: EditorSection = {
      key: newKey(),
      type,
      config: { ...SECTION_DEFS[type].defaultConfig },
    }
    mutate([...sections, section])
    setSelectedKey(section.key)
  }

  function removeSection(key: string) {
    mutate(sections.filter((s) => s.key !== key))
    if (selectedKey === key) setSelectedKey(null)
  }

  function updateConfig(key: string, config: SectionConfig) {
    mutate(sections.map((s) => (s.key === key ? { ...s, config } : s)))
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = sections.findIndex((s) => s.key === active.id)
    const to = sections.findIndex((s) => s.key === over.id)
    mutate(arrayMove(sections, from, to))
  }

  function save() {
    const payload: SavedSection[] = sections.map((s) => ({
      type: s.type,
      config: s.config,
    }))
    startSaving(async () => {
      await saveSections(payload)
      setDirty(false)
      toast.success("Changes saved")
    })
  }

  function togglePublish() {
    const next = !published
    startPub(async () => {
      await setSitePublished(next)
      setPublished(next)
      toast.success(next ? "Site published" : "Site unpublished")
    })
  }

  return (
    <div className="fixed inset-0 top-0 left-64 flex flex-col">
      {/* Toolbar */}
      <div className="bg-background flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold">Page Builder</h1>
          {dirty && (
            <span className="text-muted-foreground text-xs">
              • unsaved changes
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/${data.slug}`}
            target="_blank"
            className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm"
          >
            <ExternalLink className="size-3.5" /> View live
          </Link>
          <Button
            size="sm"
            variant={published ? "secondary" : "outline"}
            disabled={pubPending}
            onClick={togglePublish}
          >
            {pubPending
              ? "…"
              : published
                ? "Published ✓"
                : "Publish site"}
          </Button>
          <Button size="sm" disabled={!dirty || saving} onClick={save}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar: add sections */}
        <aside className="bg-muted/30 w-48 shrink-0 overflow-auto border-r p-3">
          <p className="text-muted-foreground mb-2 text-xs font-medium uppercase">
            Add section
          </p>
          <div className="flex flex-col gap-1">
            {SECTION_ORDER.map((type) => (
              <button
                key={type}
                onClick={() => addSection(type)}
                className="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
              >
                <Plus className="size-3.5" /> {SECTION_DEFS[type].label}
              </button>
            ))}
          </div>
        </aside>

        {/* Canvas: live preview + reorder */}
        <div
          className="flex-1 overflow-auto bg-white"
          style={themeToStyle(data.business.theme as HotelTheme)}
        >
          {sections.length === 0 ? (
            <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
              Add a section from the left to start building.
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={sections.map((s) => s.key)}
                strategy={verticalListSortingStrategy}
              >
                {sections.map((s) => (
                  <CanvasItem
                    key={s.key}
                    section={s}
                    data={data}
                    selected={s.key === selectedKey}
                    onSelect={() => setSelectedKey(s.key)}
                    onRemove={() => removeSection(s.key)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Inspector */}
        <aside className="w-80 shrink-0 overflow-auto border-l p-4">
          {selected ? (
            <Inspector
              type={selected.type}
              config={selected.config}
              onChange={(config) => updateConfig(selected.key, config)}
            />
          ) : (
            <p className="text-muted-foreground text-sm">
              Select a section to edit it.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

function CanvasItem({
  section,
  data,
  selected,
  onSelect,
  onRemove,
}: {
  section: EditorSection
  data: HotelData
  selected: boolean
  onSelect: () => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.key })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "relative border-b",
        selected && "ring-primary ring-2 ring-inset",
        isDragging && "opacity-60",
      )}
    >
      <div className="pointer-events-none">
        <StaticMotionProvider>
          <SectionRenderer
            type={section.type}
            config={section.config}
            data={data}
            editor
          />
        </StaticMotionProvider>
      </div>

      {/* Selection overlay */}
      <button
        type="button"
        onClick={onSelect}
        className="absolute inset-0 z-0 cursor-pointer"
        aria-label={`Select ${SECTION_DEFS[section.type].label}`}
      />

      {/* Controls */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
        <span className="bg-background/90 rounded border px-2 py-0.5 text-xs font-medium">
          {SECTION_DEFS[section.type].label}
        </span>
        <button
          type="button"
          className="bg-background/90 hover:bg-muted cursor-grab rounded border p-1"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="bg-background/90 hover:bg-muted rounded border p-1"
          aria-label="Delete section"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
