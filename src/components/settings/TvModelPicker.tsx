import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { modelChanged } from "@/features/tv/tvSlice"
import { TV_MODEL_LIST } from "@/features/tv/tvModels"
import { cn } from "@/lib/utils"

/** Радио-карточки выбора модели телевизора: свотч корпуса + название. */
export function TvModelPicker() {
  const dispatch = useAppDispatch()
  const model = useAppSelector((s) => s.tv.model)

  return (
    <div role="radiogroup" aria-label="Модель телевизора" className="flex gap-2">
      {TV_MODEL_LIST.map((spec) => {
        const selected = spec.id === model
        return (
          <button
            key={spec.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => dispatch(modelChanged(spec.id))}
            className={cn(
              "flex flex-1 flex-col items-center gap-2 rounded-md border p-3 transition-colors",
              selected
                ? "border-transparent ring-2 ring-ring"
                : "hover:bg-accent"
            )}
          >
            <span
              className="h-8 w-12 rounded-sm"
              style={{ background: spec.swatch }}
              aria-hidden
            />
            <span className="text-sm">{spec.name}</span>
          </button>
        )
      })}
    </div>
  )
}
