import { useState } from "react"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import {
  channelMoved,
  channelRemoved,
  type Channel,
} from "@/features/channels/channelsSlice"
import { PROVIDER_LABEL } from "@/lib/url-parser/parse"
import { Button } from "@/components/ui/button"
import { ChevronUp, ChevronDown, Pencil, X, GripVertical } from "lucide-react"

interface ChannelListProps {
  onEdit: (channel: Channel) => void
}

interface RowProps {
  channel: Channel
  index: number
  total: number
  onEdit: (channel: Channel) => void
}

function ChannelRow({ channel, index, total, onEdit }: RowProps) {
  const dispatch = useAppDispatch()
  const [confirm, setConfirm] = useState(false)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: channel.id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center gap-2 rounded-md border bg-secondary/40 px-2.5 py-1.5"
      data-dragging={isDragging}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        aria-label="Перетащить"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <span
        className="phosphor w-7 shrink-0 text-center text-lg"
        style={{ fontFamily: "var(--font-seg)" }}
      >
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{channel.name}</div>
        <div className="truncate text-[0.7rem] text-muted-foreground">
          {PROVIDER_LABEL[channel.source.provider]}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          size="icon"
          variant="ghost"
          className="size-7"
          aria-label="Вверх"
          disabled={index === 0}
          onClick={() => dispatch(channelMoved({ from: index, to: index - 1 }))}
        >
          <ChevronUp className="size-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="size-7"
          aria-label="Вниз"
          disabled={index === total - 1}
          onClick={() => dispatch(channelMoved({ from: index, to: index + 1 }))}
        >
          <ChevronDown className="size-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="size-7"
          aria-label="Изменить"
          onClick={() => onEdit(channel)}
        >
          <Pencil className="size-4" />
        </Button>
        {confirm ? (
          <Button
            size="sm"
            variant="destructive"
            className="h-7 px-2 text-xs"
            onClick={() => dispatch(channelRemoved(channel.id))}
            onBlur={() => setConfirm(false)}
          >
            точно?
          </Button>
        ) : (
          <Button
            size="icon"
            variant="ghost"
            className="size-7 text-destructive"
            aria-label="Удалить"
            onClick={() => setConfirm(true)}
          >
            <X className="size-4" />
          </Button>
        )}
      </div>
    </li>
  )
}

export function ChannelList({ onEdit }: ChannelListProps) {
  const dispatch = useAppDispatch()
  const items = useAppSelector((s) => s.channels.items)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Каналов пока нет. Добавьте первый ниже.
      </p>
    )
  }

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = items.findIndex((c) => c.id === active.id)
    const to = items.findIndex((c) => c.id === over.id)
    if (from !== -1 && to !== -1) dispatch(channelMoved({ from, to }))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={items.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="flex flex-col gap-1.5">
          {items.map((ch, i) => (
            <ChannelRow
              key={ch.id}
              channel={ch}
              index={i}
              total={items.length}
              onEdit={onEdit}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
