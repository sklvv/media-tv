import { TVScreen } from "./TVScreen"
import { ControlPanel } from "./ControlPanel"

/**
 * Корпус ретро-телевизора: пластиковый кейс, утопленное CRT-обрамление
 * с экраном (4:3), справа — «бренд» и декоративный регулятор, снизу —
 * панель управления (LED, кнопки, динамик).
 */
export function RetroTV() {
  return (
    <div className="tv-case relative rounded-[2.2rem] p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* CRT-обрамление + экран */}
        <div
          className="relative rounded-[1.4rem] p-3"
          style={{
            background: "linear-gradient(160deg,#2a2a2e,#101012)",
            boxShadow:
              "inset 0 3px 10px rgba(0,0,0,0.9), inset 0 -2px 6px rgba(255,255,255,0.05)",
          }}
        >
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
          <div
            className="text-lg font-bold uppercase tracking-tight text-zinc-700"
            style={{ textShadow: "0 1px 0 rgba(255,255,255,0.35)" }}
          >
            Электрон
          </div>
          {/* декоративный регулятор */}
          <div
            className="h-12 w-12 rounded-full sm:h-14 sm:w-14"
            style={{
              background:
                "radial-gradient(circle at 38% 32%, #55555c, #2a2a30 70%)",
              boxShadow:
                "inset 0 2px 3px rgba(255,255,255,0.25), inset 0 -3px 5px rgba(0,0,0,0.6), 0 3px 5px rgba(0,0,0,0.5)",
            }}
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
