import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { channelsReplaced } from "@/features/channels/channelsSlice"
import { channelSelected } from "@/features/tv/tvSlice"
import { mergeChannels, type ImportPreview } from "@/features/channels/importChannels"
import { PROVIDER_LABEL } from "@/lib/url-parser/parse"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"

interface ImportDialogProps {
  preview: ImportPreview
  onClose: () => void
}

export function ImportDialog({ preview, onClose }: ImportDialogProps) {
  const dispatch = useAppDispatch()
  const existing = useAppSelector((s) => s.channels.items)
  const currentId = useAppSelector((s) => s.tv.currentChannelId)

  const { channels, skippedCount } = preview
  const hasChannels = channels.length > 0

  const addToMine = () => {
    dispatch(channelsReplaced(mergeChannels(existing, channels)))
    onClose()
  }

  const replaceMine = () => {
    dispatch(channelsReplaced(channels))
    const stillValid = currentId && channels.some((c) => c.id === currentId)
    if (!stillValid && channels.length > 0) {
      dispatch(channelSelected(channels[0].id))
    }
    onClose()
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Вам поделились каналами</DialogTitle>
          <DialogDescription>
            {hasChannels
              ? "Добавьте их к своим или замените ими текущий список."
              : "К сожалению, ни одну ссылку не удалось распознать."}
          </DialogDescription>
        </DialogHeader>

        {hasChannels && (
          <ScrollArea className="max-h-[45vh] pr-3">
            <ul className="flex flex-col gap-1.5">
              {channels.map((channel, index) => (
                <li
                  key={channel.id}
                  className="flex items-center gap-2 rounded-md border bg-secondary/40 px-2.5 py-1.5"
                >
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
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}

        {skippedCount > 0 && (
          <p className="text-xs text-muted-foreground">
            {skippedCount}{" "}
            {skippedCount === 1 ? "ссылка не распознана и будет" : "ссылок не распознаны и будут"}{" "}
            пропущены.
          </p>
        )}

        <DialogFooter>
          {hasChannels ? (
            <>
              <Button variant="ghost" onClick={onClose}>
                Отмена
              </Button>
              <Button variant="secondary" onClick={replaceMine}>
                Заменить мои
              </Button>
              <Button onClick={addToMine}>Добавить к моим</Button>
            </>
          ) : (
            <Button onClick={onClose}>Закрыть</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
