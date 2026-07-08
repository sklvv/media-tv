import { cn } from "@/lib/utils"
import { playClick } from "@/lib/sounds"

interface TVButtonProps {
  label: string
  onClick: () => void
  className?: string
  variant?: "default" | "power"
  ariaLabel?: string
}

/**
 * Выпуклая физическая кнопка корпуса: radial-gradient + box-shadows,
 * :active вдавливается. Клик-звук через Web Audio.
 */
export function TVButton({
  label,
  onClick,
  className,
  variant = "default",
  ariaLabel,
}: TVButtonProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel ?? label}
      onClick={() => {
        playClick()
        onClick()
      }}
      className={cn(
        "tv-btn select-none rounded-full text-[0.62rem] font-bold uppercase tracking-wider",
        "text-zinc-300 active:text-white",
        variant === "power" && "text-red-300",
        className
      )}
    >
      {label}
    </button>
  )
}
