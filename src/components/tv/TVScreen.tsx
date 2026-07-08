import { useEffect, useRef, useState } from "react"
import { useAppSelector } from "@/app/hooks"
import { PlayerHost } from "@/players/PlayerHost"
import type { PlayerHandle } from "@/players/types"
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
  const playerRef = useRef<PlayerHandle>(null)
  const [playing, setPlaying] = useState(true)

  // Сброс ошибки и состояния воспроизведения при смене канала (новый плеер — автоплей)
  useEffect(() => {
    setErrored(false)
    setPlaying(true)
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

  // Клик по экрану — toggle play/pause активного плеера
  const togglePlay = () => {
    const p = playerRef.current
    if (!p || !p.capabilities.pause) return
    if (playing) {
      p.pause()
      setPlaying(false)
    } else {
      p.play()
      setPlaying(true)
    }
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* z0: плеер */}
      {showPlayer && current && (
        <PlayerHost
          channel={current}
          playerRef={playerRef}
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

      {/* z25: индикатор паузы поверх видео */}
      {showPlayer && !playing && (
        <div className="pointer-events-none absolute inset-0 z-25 flex items-center justify-center">
          <span className="phosphor" style={{ fontSize: "3rem", letterSpacing: "0.15em" }}>
            ❚❚
          </span>
        </div>
      )}

      {/* z30: скан-линии + щит поверх iframe; клик по экрану = play/pause */}
      <ScanlinesOverlay onScreenClick={showPlayer ? togglePlay : undefined} />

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
