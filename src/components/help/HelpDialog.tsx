import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

interface HelpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
      {children}
    </kbd>
  )
}

function Row({ keys, children }: { keys: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="flex w-28 shrink-0 items-center gap-1">{keys}</span>
      <span className="text-sm text-muted-foreground">{children}</span>
    </div>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-sm font-medium">{children}</h3>
}

export function HelpDialog({ open, onOpenChange }: HelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Как пользоваться</DialogTitle>
          <DialogDescription>
            Управление телевизором и настройка каналов.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-3">
          <div className="flex flex-col gap-4">
            <section className="flex flex-col gap-2">
              <SectionTitle>Кнопки на корпусе</SectionTitle>
              <Row keys={<Key>⏻</Key>}>включить / выключить телевизор</Row>
              <Row
                keys={
                  <>
                    <Key>CH−</Key>
                    <Key>CH+</Key>
                  </>
                }
              >
                предыдущий / следующий канал
              </Row>
              <Row
                keys={
                  <>
                    <Key>VOL−</Key>
                    <Key>VOL+</Key>
                  </>
                }
              >
                тише / громче
              </Row>
              <p className="text-xs text-muted-foreground">
                Кнопки каналов и громкости работают только при включённом
                телевизоре.
              </p>
            </section>

            <Separator />

            <section className="flex flex-col gap-2">
              <SectionTitle>Клавиатура</SectionTitle>
              <Row keys={<Key>P</Key>}>питание (вкл/выкл)</Row>
              <Row
                keys={
                  <>
                    <Key>↑</Key>
                    <Key>↓</Key>
                  </>
                }
              >
                следующий / предыдущий канал
              </Row>
              <Row
                keys={
                  <>
                    <Key>→</Key>
                    <Key>←</Key>
                  </>
                }
              >
                громче / тише
              </Row>
              <Row
                keys={
                  <>
                    <Key>1</Key>–<Key>9</Key>
                  </>
                }
              >
                переключиться на канал с этим номером
              </Row>
              <p className="text-xs text-muted-foreground">
                Клавиши, кроме P, работают при включённом телевизоре. Для
                каналов Instagram регулировка громкости недоступна — на экране
                появится подсказка.
              </p>
            </section>

            <Separator />

            <section className="flex flex-col gap-2">
              <SectionTitle>Каналы и настройки</SectionTitle>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>
                  Откройте настройки — кнопка с шестерёнкой в правом верхнем
                  углу.
                </li>
                <li>
                  «Добавить канал» — укажите название и ссылку на видео или
                  плейлист: YouTube, Rutube, VK Видео или Instagram.
                </li>
                <li>
                  Порядок в списке задаёт номера каналов — перетаскивайте
                  строки или используйте стрелки, чтобы поменять.
                </li>
                <li>
                  У каждого канала есть кнопки «Изменить» и «Удалить».
                </li>
                <li>
                  «Поделиться каналами» — создаёт ссылку; открывший её увидит
                  диалог импорта вашего списка.
                </li>
                <li>Там же можно выбрать модель телевизора.</li>
              </ul>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
