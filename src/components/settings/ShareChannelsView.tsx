import { useMemo, useRef, useState } from "react"
import { ArrowLeft, Check, Copy, Share2 } from "lucide-react"

import { useAppSelector } from "@/app/hooks"
import { PROVIDER_LABEL } from "@/lib/url-parser/parse"
import { buildShareLink } from "@/lib/share/link"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

interface ShareChannelsViewProps {
  onDone: () => void
}

const MAX_SAFE_LEN = 2000

export function ShareChannelsView({ onDone }: ShareChannelsViewProps) {
  const items = useAppSelector((s) => s.channels.items)
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(items.map((c) => c.id))
  )
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState<string | null>(null)
  const fallbackRef = useRef<HTMLInputElement>(null)

  const selectedChannels = useMemo(
    () => items.filter((c) => selected.has(c.id)),
    [items, selected]
  )
  const link = useMemo(
    () =>
      selectedChannels.length > 0
        ? buildShareLink(
            selectedChannels.map((c) => ({ name: c.name, url: c.url }))
          )
        : "",
    [selectedChannels]
  )

  const allSelected = items.length > 0 && selected.size === items.length
  const tooLong = link.length > MAX_SAFE_LEN

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(items.map((c) => c.id)))
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setFallback(null)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setFallback(link)
      window.setTimeout(() => {
        fallbackRef.current?.focus()
        fallbackRef.current?.select()
      }, 0)
    }
  }

  const nativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function"

  const share = () => {
    void navigator.share({ url: link }).catch(() => {})
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Выберите каналы, чтобы поделиться ссылкой
        </span>
        {items.length > 0 && (
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={toggleAll}
          >
            {allSelected ? "Снять все" : "Выбрать все"}
          </button>
        )}
      </div>

      <ScrollArea className="max-h-[40vh] pr-3">
        <ul className="flex flex-col gap-1.5">
          {items.map((channel, index) => (
            <li
              key={channel.id}
              className="flex items-center gap-2 rounded-md border bg-secondary/40 px-2.5 py-1.5"
            >
              <Checkbox
                checked={selected.has(channel.id)}
                onCheckedChange={() => toggle(channel.id)}
                aria-label={channel.name}
              />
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

      {tooLong && (
        <p className="text-xs text-destructive">
          Ссылка получилась длиннее {MAX_SAFE_LEN} символов и может не открыться в
          некоторых мессенджерах. Выберите меньше каналов.
        </p>
      )}

      {fallback && (
        <Input
          ref={fallbackRef}
          readOnly
          value={fallback}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}

      <Separator />

      <div className="flex gap-2">
        <Button variant="ghost" onClick={onDone}>
          <ArrowLeft className="size-4" />
          Назад
        </Button>
        <div className="flex-1" />
        {nativeShare && (
          <Button
            variant="secondary"
            disabled={selectedChannels.length === 0}
            onClick={share}
          >
            <Share2 className="size-4" />
            Поделиться…
          </Button>
        )}
        <Button disabled={selectedChannels.length === 0} onClick={copyLink}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Скопировано" : "Скопировать ссылку"}
        </Button>
      </div>
    </div>
  )
}
