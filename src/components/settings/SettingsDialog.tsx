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
import { Plus, Share2 } from "lucide-react"
import { useAppSelector } from "@/app/hooks"
import { ChannelList } from "./ChannelList"
import { ChannelForm } from "./ChannelForm"
import { ShareChannelsView } from "./ShareChannelsView"
import { TvModelPicker } from "./TvModelPicker"

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Mode =
  | { kind: "list" }
  | { kind: "add" }
  | { kind: "edit"; channel: Channel }
  | { kind: "share" }

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" })
  const hasChannels = useAppSelector((s) => s.channels.items.length > 0)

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
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setMode({ kind: "add" })}
              >
                <Plus className="size-4" />
                Добавить канал
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                disabled={!hasChannels}
                onClick={() => setMode({ kind: "share" })}
              >
                <Share2 className="size-4" />
                Поделиться каналами
              </Button>
            </div>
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
        {mode.kind === "share" && <ShareChannelsView onDone={backToList} />}
      </DialogContent>
    </Dialog>
  )
}
