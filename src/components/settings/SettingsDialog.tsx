import { useState } from "react"
import type { Channel } from "@/features/channels/channelsSlice"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ChannelList } from "./ChannelList"
import { ChannelForm } from "./ChannelForm"
import { TvModelPicker } from "./TvModelPicker"

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; channel: Channel }

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" })

  const backToList = () => setMode({ kind: "list" })

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setMode({ kind: "list" })
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Настройки</DialogTitle>
          <DialogDescription>
            YouTube, Rutube, VK Видео или Instagram. Порядок задаёт номер канала.
          </DialogDescription>
        </DialogHeader>

        {mode.kind === "list" && (
          <div className="flex flex-col gap-3">
            <ScrollArea className="max-h-[45vh] pr-3">
              <ChannelList
                onEdit={(channel) => setMode({ kind: "edit", channel })}
              />
            </ScrollArea>
            <Separator />
            <Button
              variant="secondary"
              onClick={() => setMode({ kind: "add" })}
            >
              <Plus className="size-4" />
              Добавить канал
            </Button>
            <Separator />
            <div className="flex flex-col gap-2">
              <div className="text-sm text-muted-foreground">
                Модель телевизора
              </div>
              <TvModelPicker />
            </div>
          </div>
        )}

        {mode.kind === "add" && <ChannelForm onDone={backToList} />}
        {mode.kind === "edit" && (
          <ChannelForm editing={mode.channel} onDone={backToList} />
        )}
      </DialogContent>
    </Dialog>
  )
}
