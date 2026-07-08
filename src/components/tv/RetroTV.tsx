import { useAppSelector } from "@/app/hooks"
import { TV_MODELS } from "@/features/tv/tvModels"
import { cn } from "@/lib/utils"
import { TVScreen } from "./TVScreen"
import { ControlPanel } from "./ControlPanel"

/**
 * Корпус ретро-телевизора: пластиковый кейс, утопленное CRT-обрамление
 * с экраном (4:3), справа — «бренд» и декоративный регулятор, снизу —
 * панель управления (LED, кнопки, динамик).
 * Вид (цвета, радиусы, бренд) задаётся выбранной моделью через --tv-* переменные.
 */
export function RetroTV() {
  const model = useAppSelector((s) => s.tv.model)
  const spec = TV_MODELS[model]

  return (
    <div className={cn("tv-case relative p-5 sm:p-7", spec.className)}>
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* CRT-обрамление + экран */}
        <div className="tv-bezel relative rounded-[1.4rem] p-3">
          <div
            className="relative overflow-hidden rounded-[0.8rem]"
            style={{
              width: "min(74vw, 640px)",
              aspectRatio: "4 / 3",
              boxShadow:
                "inset 0 0 40px rgba(0,0,0,0.9), 0 0 0 2px rgba(0,0,0,0.6)",
            }}
          >
            <TVScreen />
          </div>
        </div>

        {/* Боковая панель бренда */}
        <div className="flex flex-row items-center justify-between sm:w-28 sm:flex-col sm:items-center sm:justify-start sm:gap-6 sm:pt-2">
          <div className="tv-brand text-lg font-bold uppercase tracking-tight">
            {spec.brandLabel}
          </div>
          {/* декоративный регулятор */}
          <div
            className="tv-knob h-12 w-12 rounded-full sm:h-14 sm:w-14"
            aria-hidden
          />
          <div className="tv-speaker hidden h-16 w-8 sm:block" aria-hidden />
        </div>
      </div>

      {/* Панель управления */}
      <div className="mt-5 flex justify-center sm:justify-start">
        <ControlPanel />
      </div>
    </div>
  )
}
