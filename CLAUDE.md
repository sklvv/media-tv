# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — dev-сервер Vite (http://localhost:5173)
- `npm run build` — `tsc -b && vite build`
- `npm run test` — все тесты (`vitest run`)
- `npx vitest run src/lib/url-parser/parse.test.ts` — один файл; `npx vitest -t "имя теста"` — по имени
- `npm run lint` — **oxlint** (не ESLint), конфиг `.oxlintrc.json`

## Architecture

«Ретро-ТВ» — клиентская SPA без бэкенда: телевизор 90-х, где «канал» = видео/плейлист,
встроенный через официальный embed-плеер (YouTube, Rutube, VK, Instagram). Целые сайты
в iframe встроить нельзя (X-Frame-Options), поэтому только embed-плееры; их API позволяют
кнопкам корпуса и клавиатуре реально управлять воспроизведением. UI на русском, без i18n.

Стек: React 19, Vite 8, Redux Toolkit, Tailwind v4, shadcn/ui, TypeScript ~6.0, Vitest.

### State (Redux)

- Два слайса: `channels` (`src/features/channels/channelsSlice.ts` — `items[]`, порядок
  массива = номера каналов) и `tv` (`src/features/tv/tvSlice.ts` —
  power/volume/currentChannelId/switching/osd/model).
- Редьюсеры строго синхронные. Вся асинхронность и таймеры (помехи при переключении,
  анимация выключения) — в thunks `src/features/tv/tvThunks.ts`; там же экспортируются
  константы длительностей.
- Правило: в Redux — то, что читают кнопки/OSD/плееры/настройки; локальный `useState` —
  эфемерный UI (открытость диалогов, поля форм).
- Персистентность: `src/app/persistence.ts` — localStorage-ключ `media-tv:v1`, дебаунс
  300мс через listener middleware. **`power` не сохраняется намеренно**: ТВ всегда
  стартует выключенным, чтобы нажатие POWER давало user-gesture для autoplay.

### Плееры (`src/players/`)

- Контракт `TVPlayer` + `PlayerCapabilities` в `types.ts`. По адаптеру-компоненту на
  провайдера, каждый отдаёт `PlayerHandle` через `useImperativeHandle`.
- `PlayerHost.tsx` — единственный мост Redux → императивный API плеера; ремоунт адаптера
  через `key={channel.id}` при смене канала.
- `capabilities.ts`: у Instagram нет volume/pause — UI деградирует изящно (OSD
  «ГРОМКОСТЬ НЕДОСТУПНА» вместо no-op).
- `youtubeApiLoader.ts` — singleton-загрузчик IFrame API (StrictMode-safe).
- Rutube/VK работают через postMessage: всегда проверка `event.origin`, явный
  `targetOrigin`, очередь команд до `player:ready`.

### URL-parser (`src/lib/url-parser/`)

`parseChannelUrl(raw)` → `ParsedSource | null` — discriminated union по `provider`
(`types.ts`). Чек-лист нового провайдера: union + `PROVIDER_LABEL` в `types.ts` →
модуль-парсер → ветка hostname в `parse.ts` → адаптер в `src/players/` + ветка в
`PlayerHost.tsx` → `providerCapabilities` и `dedupKey` (`importChannels.ts`) → кейсы
в `parse.test.ts`.

### Шаринг каналов (`src/lib/share/`)

- `codec.ts` — чистая логика без DOM: формат `{v:1, c:[{n,u}]}`, base64url(UTF-8 JSON)
  через TextEncoder (обычный `btoa` падает на кириллице). `decodeShare` возвращает `null`
  на битом payload.
- `link.ts` — DOM-обёртка: ссылка вида `#share=<payload>`, чтение/очистка хэша.
- Импорт: `src/features/channels/importChannels.ts` — парсинг, дедуп по нормализованному
  `dedupKey`, merge; применяется через существующий экшен `channelsReplaced`.

### Компоненты

- `components/tv/` — визуал: `RetroTV` (корпус), `TVScreen` (слои по z-index:
  PlayerHost → NoiseCanvas → OSD → PowerAnimation → ScanlinesOverlay), OSD, кнопки.
- `components/settings/` — `SettingsDialog` (режимы list/add/edit/share), `ChannelList`
  (drag-and-drop на dnd-kit), `ChannelForm`, `ShareChannelsView`, `ImportDialog`,
  `TvModelPicker`.
- `components/ui/` — сгенерированный shadcn, без нужды руками не редактировать.

### Неочевидное

- Alias `@/` → `./src` прописан в `vite.config.ts` и tsconfig (`paths`).
- Tailwind v4 без `tailwind.config.js` — через `@tailwindcss/vite`; тема и CSS-переменные
  в `src/index.css`.
- Vitest без собственного конфига (наследует `vite.config.ts`); тесты co-located рядом
  с кодом; тестируется только чистая логика (парсер, codec, импорт), не UI.
- Три модели корпуса ТВ (`src/features/tv/tvModels.ts`) переключаются CSS-классами
  `.tv-model-*`, переопределяющими `--tv-*` переменные.
- `plans/PWA-PLAN.md` — ещё не реализованный план (PWA); `plans/SHARING-PLAN.md` уже
  реализован в коде.

# Правила работы (экономия токенов основного контекста)

Главный принцип: **основное контекстное окно — дорогой ресурс**. Не засоряй его сырыми
данными (дампами файлов, выводом поиска, длинными логами). Делегируй чтение и поиск
саб-агентам, держи в основном контексте только выводы и решения.

## Всегда делегируй саб-агентам

- **Поиск / разведка по коду** (где что лежит, как называется, кто вызывает) → агент
  `Explore` или `general-purpose`. Возвращай только заключение, не содержимое файлов.
- **Многофайловое чтение** (ответ требует свести воедино 3+ файла) → саб-агент,
  который читает и отдаёт краткое резюме. Не читай файлы по одному в основной контекст.
- **Многошаговые задачи** (миграции, аудиты, широкие правки) → саб-агент или Workflow.
- Единичный факт, когда точно известны файл и строка → читай напрямую, без агента.

Правило большого пальца: если задача — «прочитать много, чтобы сказать мало», это работа
для саб-агента. Один раз делегировав поиск, **не дублируй** его сам — жди результат.

## Параллель по умолчанию

- Независимые операции — в **одном** сообщении несколькими tool-call'ами (чтения,
  grep'ы, несколько саб-агентов сразу). Не гоняй их последовательно.
- Несколько независимых направлений разведки → несколько агентов в одном сообщении,
  они работают конкурентно.
- Последовательно — только при реальной зависимости (результат A нужен для B).

## Держи основной контекст чистым

- Не вставляй в ответ большие куски файлов/логов «для контекста». Ссылайся на
  `путь:строка`.
- Резюмируй результаты агентов в 2–5 строк, не пересказывай их дампы.
- Временные файлы, промежуточные результаты → в scratchpad, не в основной контекст.
- Не перечитывай файл, который только что отредактировал, ради проверки.

## Workflow для масштаба

Для по-настоящему широких задач (аудит всего репозитория, массовая миграция, обзор по
многим измерениям) — предлагай Workflow с fan-out, только когда пользователь явно
согласился на многоагентную оркестровку.
