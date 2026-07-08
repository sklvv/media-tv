/**
 * Скан-линии + виньетка + диагональный блик поверх экрана. Также служит
 * pointer-events-щитом: перехватывает клики/фокус, чтобы iframe плеера не
 * ловил их и не рушил иллюзию телевизора.
 *
 * Клик по экрану обрабатывает сам щит (onScreenClick) — так play/pause по
 * тапу на видео работает, но клики по-прежнему не доходят до iframe.
 */
export function ScanlinesOverlay({
  onScreenClick,
}: {
  onScreenClick?: () => void
}) {
  return (
    <div
      className={`pointer-events-auto absolute inset-0 z-30 select-none${
        onScreenClick ? " cursor-pointer" : ""
      }`}
      onClick={onScreenClick}
    >
      {/* скан-линии */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,0.28) 3px, rgba(0,0,0,0.28) 4px)",
          mixBlendMode: "multiply",
        }}
      />
      {/* виньетка */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      {/* диагональный блик стекла */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 100%)",
        }}
      />
    </div>
  )
}
