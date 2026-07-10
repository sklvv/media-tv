# Ретро-ТВ: веб-приложение «телевизор с каналами»

## Контекст

Проект с нуля в пустой папке `/Users/sklvv/code/media-tv`. SPA: на экране ретро-телевизор в стиле 90-х (серый пластик, кнопки, зелёный LED, VHS-помехи). Пользователь переключает «каналы» кнопками на корпусе ТВ, управляет громкостью и выключает телевизор. Каналы настраиваются через шестерёнку в углу страницы.

**Ключевое решение (согласовано):** целые сайты в iframe встроить нельзя (X-Frame-Options), поэтому канал = конкретное видео/плейлист/трансляция через официальные **embed-плееры**: YouTube (IFrame Player API), Rutube (postMessage API), VK Видео (JS SDK/postMessage), Instagram (только отдельные посты/reels, без управления звуком — деградирует изящно). Благодаря API плееров кнопки громкости и питания реально работают.

Стек (задан пользователем): React + TypeScript + Redux Toolkit + shadcn/ui (Tailwind v4). Сборка: Vite. UI на русском. Настройки — в localStorage.

## 1. Скаффолдинг

```bash
npm create vite@latest . -- --template react-ts && npm install
npm install tailwindcss @tailwindcss/vite @reduxjs/toolkit react-redux
npx shadcn@latest init   # после настройки alias "@/" в vite.config.ts и tsconfig
npx shadcn@latest add dialog button input label separator scroll-area alert
```

- Tailwind v4 — через Vite-плагин, без tailwind.config.js; `src/index.css` → `@import "tailwindcss";`
- Alias `@/` → `./src` в `vite.config.ts` + `tsconfig.json` **и** `tsconfig.app.json` (shadcn проверяет оба).
- Пиксельные шрифты с кириллицей в `public/fonts/` (DSEG7 для цифр канала, Pixelify Sans / кириллический пиксельный для OSD-текста) — важно для «не ИИ-шного» вида.
- Dev-зависимость `vitest` для тестов парсера URL. Позже (полировка): `@dnd-kit/core @dnd-kit/sortable`.

## 2. Архитектура

```
src/
  app/store.ts, hooks.ts, persistence.ts
  features/channels/channelsSlice.ts, defaultChannels.ts
  features/tv/tvSlice.ts
  lib/url-parser/parse.ts (+ youtube.ts rutube.ts vk.ts instagram.ts, parse.test.ts)
  lib/sounds.ts                 # Web Audio: клики кнопок, «щелчок» питания
  players/types.ts, PlayerHost.tsx, YouTubePlayer.tsx, RutubePlayer.tsx,
          VKPlayer.tsx, InstagramPlayer.tsx, youtubeApiLoader.ts
  components/tv/RetroTV.tsx, TVScreen.tsx, NoiseCanvas.tsx, ScanlinesOverlay.tsx,
               PowerAnimation.tsx, ChannelOsd.tsx, VolumeOsd.tsx, TVButton.tsx, ControlPanel.tsx
  components/settings/SettingsDialog.tsx, ChannelList.tsx, ChannelForm.tsx
  components/ui/                # сгенерированные shadcn
```

### Redux-слайсы

**`channelsSlice`** — `{ items: Channel[] }`, порядок массива = номера каналов (1-N). `Channel = { id, name, url (сырая ссылка для редактирования), source: ParsedSource }`. Действия: `channelAdded/Updated/Removed/Moved`.

**`tvSlice`**:
- `power: 'on' | 'off' | 'turning-off'` ('turning-off' — фаза CRT-анимации выключения)
- `volume: 0..100` (шаг 10), `currentChannelId`, `switching: boolean` (помехи), `osd: 'channel' | 'volume' | 'none'`
- Thunks `channelUp/Down` читают список каналов для wraparound.

В Redux — всё, что читают кнопки/OSD/плееры/настройки. Локальный state — только открытость диалога, поля формы, таймеры автоскрытия OSD.

### Персистентность — `createListenerMiddleware` (не redux-persist)

`app/persistence.ts`: `loadState/saveState` с ключом `media-tv:v1` и полем `version`. Листенер с debounce (~300мс) на действия `channels/*` и `tv/volumeChanged`. Сохраняем каналы, громкость, последний канал. **`power` не сохраняем** — ТВ всегда стартует выключенным (это же решает проблему autoplay: нажатие POWER = user gesture).

## 3. Абстракция плеера

`players/types.ts`:
```ts
interface TVPlayer { play(); pause(); setVolume(v: 0..100); mute(); unmute(); destroy() }
interface PlayerCapabilities { volume: boolean; pause: boolean }
```

Каждый адаптер — React-компонент со своим iframe, отдаёт `TVPlayer` через `useImperativeHandle`. **`PlayerHost.tsx`** — единственный мост Redux → императив: выбирает адаптер по провайдеру, ремоунтит по `key={channel.id}`, в `useEffect` транслирует громкость/питание в вызовы `ref.current`.

- **YouTube**: singleton-загрузчик `iframe_api` (`youtubeApiLoader.ts`, один владелец `onYouTubeIframeAPIReady`), `new YT.Player(...)` c `playerVars: { autoplay: 1, controls: 0, disablekb: 1, rel: 0 }`. Поддержка видео, плейлистов (`listType: 'playlist'`) и трансляций. `@types/youtube`.
- **Rutube**: iframe `rutube.ru/play/embed/{id}?autoplay=1`; команды `player:setVolume/pause/play/mute` через `postMessage` с явным targetOrigin; ждать `player:ready` (проверка `event.origin`), до ready — очередь команд.
- **VK Видео**: iframe `vk.com/video_ext.php?oid=..&id=..&js_api=1` + VK Video JS SDK (`VK.VideoPlayer`). Актуальный URL SDK проверить на этапе M5 (миграция на vkvideo.ru).
- **Instagram**: iframe `/reel/{code}/embed/`; `capabilities = { volume: false, pause: false }`, методы — no-op. При нажатии громкости на таком канале — мигающий зелёный OSD «ГРОМКОСТЬ НЕДОСТУПНА». В форме настроек — Alert-подсказка.

### Парсер URL (`lib/url-parser/parse.ts`)

`parseChannelUrl(raw): ParsedSource | null` — `new URL()` (добавить https:// если нет), роутинг по hostname:
- YouTube: `youtu.be/{id}`, `watch?v=` (+`list=` → плейлист), `/shorts|live|embed/{id}`, `/playlist?list=`; id-видео `[\w-]{11}`
- Rutube: `/(video|shorts|live)/([0-9a-f]{32})`, а также готовые `/play/embed/`
- VK: `/video(-?\d+)_(\d+)/` в path или параметре `z`; `video_ext.php` → `oid`/`id`
- Instagram: `/(reel|p|tv)/([\w-]+)`

`null` → ошибка формы «Не удалось распознать ссылку…». **`parse.test.ts`** с таблицей ~15 реальных URL (самый регрессионно-опасный модуль).

## 4. Визуал телевизора

Слои в `RetroTV.tsx`: пластиковый корпус (CSS: border-radius, inset-тени, SVG feTurbulence как текстура пластика) → `TVScreen` → внутри по z-index: `PlayerHost` → `NoiseCanvas` (помехи) → `PowerAnimation` → OSD → `ScanlinesOverlay` (скан-линии + виньетка + блик, `pointer-events`-щит поверх iframe — чтобы iframe не перехватывал клики/фокус клавиатуры и не рушил иллюзию). Справа/снизу `ControlPanel`: LED, кнопки `TVButton`, решётка динамика (repeating-linear-gradient).

- **Помехи** — canvas ~160×120 с `image-rendering: pixelated`, `Uint32Array` + rAF только пока виден. Опционально шум-звук через Web Audio на текущей громкости.
- **Переключение канала**: `switching=true` → помехи + мигание LED → ремоунт плеера → через ~650мс помехи гаснут, `ChannelOsd` (зелёные цифры DSEG7, phosphor-glow `text-shadow`) на 2с.
- **Выключение**: CRT-коллапс — белая линия `scaleY→0.005`, затем `scaleX→0` в точку (~400мс); включение — вспышка + помехи 500мс до маунта плеера.
- **VolumeOsd**: «ГРОМК.» + 10 блоков ▮, автоскрытие 1.5с.
- **TVButton**: выпуклая кнопка (radial-gradient + box-shadows), `:active` — сдвиг вниз и инверсия теней; клик-звук через Web Audio (без аудиофайлов).
- Пустой список каналов / ошибка YT → постоянные помехи + OSD «НЕТ СИГНАЛА».

## 5. Настройки (shadcn/ui)

Шестерёнка (`lucide-react` Settings) в правом верхнем углу страницы → `Dialog` «Настройка каналов». `ChannelList`: номер, имя, бейдж провайдера, кнопки ↑ ↓ ✎ ✕ (MVP — стрелки; dnd-kit — на полировке). `ChannelForm`: «Название» + «Ссылка», live-определение провайдера при вставке, ошибка парсинга inline. Удаление — двухкликовое «✕ → точно?» без диалогов. Тёмная фосфорно-зелёная тема настроек через переопределение CSS-переменных shadcn в `index.css`. Все строки на русском, без i18n.

## 6. Порядок работ

1. **M0** — скаффолд: Vite + Tailwind + shadcn + store с двумя слайсами + персистентность. Проверка: dev-сервер, shadcn Button рендерится, state переживает reload.
2. **M1** — корпус ТВ + один хардкод-канал YouTube: `RetroTV` визуал, `YouTubePlayer` + `PlayerHost`, POWER маунтит/анмаунтит плеер.
3. **M2** — переключение каналов: 2-3 хардкод-канала, CH± с wraparound, `NoiseCanvas`, `ChannelOsd`, LED.
4. **M3** — громкость + питание: `VolumeOsd`, CRT-анимации вкл/выкл, звуки кнопок.
5. **M4** — настройки CRUD: полный парсер URL + тесты, диалог, add/edit/delete/move, персистентность, пустое состояние «НЕТ СИГНАЛА».
6. **M5** — остальные провайдеры: Rutube → VK → Instagram (по убыванию вменяемости API), capability-aware OSD громкости.
7. **M6** — полировка: dnd-kit, текстуры/блики, шум-звук, запоминание последнего канала, клавиатура (стрелки, цифры → прыжок на канал N).

## 7. Риски

1. **Autoplay** — решён дизайном: ТВ стартует выключенным, POWER = user gesture. iframe с `allow="autoplay; encrypted-media"`. Fallback: старт muted + OSD «БЕЗ ЗВУКА — НАЖМИТЕ VOL+».
2. **StrictMode double-mount** — `destroy()` в cleanup адаптеров, guard в YT-загрузчике.
3. **postMessage** — всегда проверять `event.origin` и передавать явный targetOrigin; команды до ready — в очередь.
4. **Дрейф API Rutube/VK** — адаптеры изолированы (~100 строк каждый), актуальность VK SDK проверить на M5, не по памяти.
5. **Мёртвые ссылки** — YT даёт `onError` → «НЕТ СИГНАЛА»; Rutube/VK покажут свою ошибку за скан-линиями — приемлемо, не переусложнять.
6. **Instagram** — может показать login wall внутри embed; best-effort, капабилити-система уже деградирует изящно.
7. **Перф canvas-помех** — маленький canvas, rAF стоп при скрытии.

## Проверка

- `parse.test.ts` через `vitest` — таблица реальных URL всех четырёх провайдеров.
- Ручная e2e-проверка в браузере на каждой вехе: включение/выключение, переключение с помехами, громкость меняет звук YT-плеера, настройки переживают перезагрузку страницы, Instagram-канал показывает «ГРОМКОСТЬ НЕДОСТУПНА».
- `npm run build` + `tsc --noEmit` без ошибок.
