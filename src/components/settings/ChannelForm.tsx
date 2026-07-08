import { useMemo, useState } from "react"
import { useAppDispatch } from "@/app/hooks"
import {
  channelAdded,
  channelUpdated,
  type Channel,
} from "@/features/channels/channelsSlice"
import { parseChannelUrl, PROVIDER_LABEL } from "@/lib/url-parser/parse"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ChannelFormProps {
  /** Если задан — режим редактирования. */
  editing?: Channel | null
  onDone: () => void
}

export function ChannelForm({ editing, onDone }: ChannelFormProps) {
  const dispatch = useAppDispatch()
  const [name, setName] = useState(editing?.name ?? "")
  const [url, setUrl] = useState(editing?.url ?? "")
  const [error, setError] = useState<string | null>(null)

  // Живое определение провайдера при вводе ссылки
  const parsed = useMemo(() => parseChannelUrl(url), [url])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const source = parseChannelUrl(url)
    if (!source) {
      setError(
        "Не удалось распознать ссылку. Поддерживаются YouTube, Rutube, VK Видео и Instagram."
      )
      return
    }
    const finalName = name.trim() || PROVIDER_LABEL[source.provider]
    if (editing) {
      dispatch(channelUpdated({ id: editing.id, name: finalName, url, source }))
    } else {
      dispatch(channelAdded({ name: finalName, url, source }))
    }
    onDone()
  }

  const noVolumeHint = parsed?.provider === "instagram"

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="ch-name">Название</Label>
        <Input
          id="ch-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Напр. Первый"
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="ch-url">Ссылка</Label>
        <Input
          id="ch-url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError(null)
          }}
          placeholder="https://youtube.com/watch?v=…"
          autoComplete="off"
          aria-invalid={!!error}
        />
        {url.trim() && parsed && (
          <span className="text-xs text-primary">
            Определено: {PROVIDER_LABEL[parsed.provider]}
          </span>
        )}
        {url.trim() && !parsed && !error && (
          <span className="text-xs text-muted-foreground">
            Провайдер не распознан
          </span>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {noVolumeHint && (
        <Alert>
          <AlertDescription>
            Instagram-посты не позволяют управлять звуком — кнопки громкости
            будут недоступны на этом канале.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Отмена
        </Button>
        <Button type="submit">{editing ? "Сохранить" : "Добавить"}</Button>
      </div>
    </form>
  )
}
