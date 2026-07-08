import { useEffect, useState } from "react"
import { useAppSelector } from "@/app/hooks"
import { PlayerHost } from "@/players/PlayerHost"
import { providerCapabilities } from "@/players/capabilities"
import { startNoise, stopNoise, setNoiseVolume } from "@/lib/sounds"
import { NoiseCanvas } from "./NoiseCanvas"
import { ScanlinesOverlay } from "./ScanlinesOverlay"
import { PowerAnimation } from "./PowerAnimation"
import { ChannelOsd } from "./ChannelOsd"
import { VolumeOsd } from "./VolumeOsd"

const SUPPORTED = new Set(["youtube", "rutube", "vk", "instagram"])

export function TVScreen() {
  const power = useAppSelector((s) => s.tv.power)
  const switching = useAppSelector((s) => s.tv.switching)
  const volume = useAppSelector((s) => s.tv.volume)
  const currentId = useAppSelector((s) => s.tv.currentChannelId)
  const items = useAppSelector((s) => s.channels.items)

  const current = items.find((c) => c.id === currentId) ?? null
  const [errored, setErrored] = useState(false)

  // Сброс ошибки при смене канала
  useEffect(() => {
    setErrored(false)
  }, [currentId])

  const on = power === "on"
  const providerSupported = current ? SUPPORTED.has(current.source.provider) : false
  // Плеер монтируем только когда есть валидный поддерживаемый канал без ошибки
  const showPlayer = on && !!current && providerSupported && !errored
  const noSignal = on && !switching && (!current || !providerSupported || errored)
  const noiseActive = on && (switching || noSignal)

  // Звук помех синхронно с визуальными помехами, на текущей громкости
  useEffect(() => {
    if (noiseActive) startNoise(volume)
    else stopNoise()
    return () => stopNoise()
    // громкость намеренно вне зависимостей: её обновляет отдельный эффект,
    // чтобы не перезапускать шум при каждом изменении громкости
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noiseActive])

  useEffect(() => {
    if (noiseActive) setNoiseVolume(volume)
  }, [volume, noiseActive])

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* z0: плеер */}
      {showPlayer && current && (
        <PlayerHost
          channel={current}
          volume={providerCapabilities(current.source.provider).volume ? volume : 0}
          onError={() => setErrored(true)}
        />
      )}

      {/* z10: помехи — при переключении, включении или отсутствии сигнала */}
      <NoiseCanvas active={noiseActive} />

      {/* НЕТ СИГНАЛА */}
      {noSignal && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <span
            className="phosphor uppercase tracking-[0.3em]"
            style={{ fontSize: "1.6rem" }}
          >
            Нет сигнала
          </span>
        </div>
      )}

      {/* z40: OSD */}
      <ChannelOsd />
      <VolumeOsd />

      {/* z50: анимации питания */}
      <PowerAnimation />

      {/* z30: скан-линии + щит поверх iframe */}
      <ScanlinesOverlay />

      {/* лёгкое фосфорное свечение экрана, когда включён */}
      {on && (
        <div
          className="pointer-events-none absolute inset-0 z-5"
          style={{
            boxShadow: "inset 0 0 120px rgba(80,255,120,0.06)",
          }}
        />
      )}
    </div>
  )
}
