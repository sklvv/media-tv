# Фича: шеринг каналов по ссылке

> После утверждения плана первым шагом сохранить этот файл как `SHARING-PLAN.md` в корне проекта — пользователь будет выполнять его в другой сессии.

## Контекст

media-tv — чисто клиентская SPA (React 19 + Redux Toolkit + Vite, бэкенда нет), каналы хранятся в localStorage (`media-tv:v1`). Нужна возможность выбрать один/несколько/все каналы, получить ссылку и отправить другу; у друга по ссылке открывается ТВ с этими каналами.

Решения, подтверждённые пользователем:
- **Транспорт**: всё в URL без сервера — payload в hash (`#share=<base64url>`).
- **Импорт**: диалог с превью и выбором «Добавить к моим» / «Заменить мои».
- **Шеринг**: чекбоксы выбора каналов в настройках.

Роутинга в проекте нет (location/hash никто не читает) — конфликтов не будет.

## Формат payload

Сериализуем только `name` + `url` (компактные ключи `n`/`u`); `source` восстанавливается через `parseChannelUrl(url)` ([parse.ts:25](src/lib/url-parser/parse.ts)), `id` — через `nanoid()`.

```ts
interface SharePayloadV1 { v: 1; c: Array<{ n: string; u: string }> }
```

Кодирование: **base64url(UTF-8 JSON) без сжатия**. Обязательно `TextEncoder`/`TextDecoder` (голый `btoa` падает на кириллице), алфавит base64url (`+`→`-`, `/`→`_`, без `=`). Версия `v:1` оставляет путь к сжатию в v2. Оценка: ~100–120 символов на канал, «безопасный» лимит 2000 символов ≈ 17–18 каналов — достаточно.

Ссылка: `${location.origin}${location.pathname}#share=<payload>` — домен не хардкодить.

## Redux: без изменений слайсов

Оба режима импорта через существующий `channelsReplaced` ([channelsSlice.ts:61](src/features/channels/channelsSlice.ts)):
- «Заменить» → `channelsReplaced(imported)`
- «Добавить» → `channelsReplaced(mergeChannels(existing, imported))`

Персистентность подхватит автоматически (`channelsReplaced` уже в matcher listener'а, [persistence.ts:89](src/app/persistence.ts)). Pending import — локальный `useState` в App.tsx, не Redux (эфемерное UI-состояние).

## Новые файлы

### 1. `src/lib/share/codec.ts` — чистая логика без DOM
```ts
export interface SharedChannel { name: string; url: string }
export function encodeShare(channels: SharedChannel[]): string         // → base64url
export function decodeShare(payload: string): SharedChannel[] | null   // null = битый/чужая версия
```
`decodeShare` защитно валидирует каждую запись (типы полей, непустые строки).

### 2. `src/lib/share/link.ts` — DOM-обвязка (отдельно, чтобы codec тестировался без jsdom)
```ts
export function buildShareLink(channels: SharedChannel[]): string   // origin+pathname+"#share="+encode
export function readShareFromLocation(): SharedChannel[] | null
export function clearShareHash(): void                              // history.replaceState, no-op без #share=
```

### 3. `src/features/channels/importChannels.ts`
```ts
export interface ImportPreview { channels: Channel[]; skippedCount: number }
export function prepareImport(shared: SharedChannel[]): ImportPreview
export function mergeChannels(existing: Channel[], incoming: Channel[]): Channel[]
```
- `prepareImport`: `parseChannelUrl` на каждый url; невалидные → в `skippedCount`; пустое имя → fallback на PROVIDER_LABEL (паттерн из [ChannelForm.tsx:38](src/components/settings/ChannelForm.tsx)).
- Дедуп по нормализованному ключу из `source`, не по сырому url (`youtu.be/X` == `youtube.com/watch?v=X`): switch по provider → `"youtube:videoId/playlistId"`, `"vk:ownerId:videoId"` и т.д. Дедуп также внутри incoming.

### 4. `src/components/ui/checkbox.tsx` — shadcn Checkbox
Новая зависимость `@radix-ui/react-checkbox` (единственная; в духе проекта — все ui/-примитивы radix-based).

### 5. `src/components/settings/ShareChannelsView.tsx` — экран внутри SettingsDialog
- Props: `{ onDone: () => void }`.
- Список каналов (номер, имя, провайдер — как строки ChannelList, без drag/edit) с чекбоксами; `useState<Set<string>>`, изначально выбраны все; строка «Выбрать все».
- «Скопировать ссылку» (disabled при пустом выборе): `navigator.clipboard.writeText(buildShareLink(...))` → состояние `copied`, через 2с назад. Fallback при недоступном clipboard (insecure context): readonly `<Input>` со ссылкой и автоселектом.
- Опционально «Поделиться…» только если `typeof navigator.share === "function"`.
- Предупреждение, если длина ссылки > 2000 символов.
- «Назад» → `onDone()`.

### 6. `src/components/settings/ImportDialog.tsx` — отдельный Dialog (не в настройках)
- Props: `{ preview: ImportPreview; onClose: () => void }`.
- Заголовок «Вам поделились каналами», превью-список (имя + провайдер, ScrollArea).
- При `skippedCount > 0` — предупреждение «N ссылок не распознаны и будут пропущены».
- Кнопки: «Добавить к моим» (primary) → merge; «Заменить мои» (secondary) → replace + если старый `currentChannelId` пропал — `channelSelected(newItems[0]?.id ?? null)` (fallback при переключении уже есть в [tvThunks.ts:62-66](src/features/tv/tvThunks.ts)); «Отмена».
- Edge case: 0 валидных каналов → только предупреждение и «Закрыть».

### Тесты
- `src/lib/share/codec.test.ts` (по образцу [parse.test.ts](src/lib/url-parser/parse.test.ts)): roundtrip включая кириллицу/эмодзи; decode мусора (не-base64, не-JSON, `v:2`, `c` не массив) → `null`; результат encode URL-safe (нет `+ / = # ? %`).
- `src/features/channels/importChannels.test.ts`: prepareImport (валидные/невалидные/fallback имени); mergeChannels (дуп `youtu.be/X` vs `watch?v=X`, порядок existing сохранён, дубли внутри incoming).

## Изменения существующих файлов

### `src/components/settings/SettingsDialog.tsx`
- `type Mode` (строка 23): добавить `| { kind: "share" }`.
- В режиме `list` — кнопка «Поделиться каналами» (иконка `Share2`, variant secondary, рядом с «Добавить канал», disabled при пустом списке) → `setMode({ kind: "share" })`.
- Рендер: `{mode.kind === "share" && <ShareChannelsView onDone={backToList} />}`.

### `src/App.tsx`
- Чтение hash **в lazy-инициализаторе useState** (устойчиво к StrictMode double-mount, в отличие от useEffect):
  ```ts
  const [pendingImport, setPendingImport] = useState<ImportPreview | null>(() => {
    const shared = readShareFromLocation()
    return shared ? prepareImport(shared) : null
  })
  ```
- `useEffect(() => { clearShareHash() }, [])` — очистка hash после чтения.
- В keyboard-эффекте (строка 26) расширить guard: `if (settingsOpen || pendingImport) return`.
- Рендер: `{pendingImport && <ImportDialog preview={pendingImport} onClose={() => setPendingImport(null)} />}`.

### `package.json`
- `npm i @radix-ui/react-checkbox`.

`channelsSlice.ts`, `persistence.ts`, `store.ts` — **не трогаем**.

## Порядок работ

0. Сохранить этот план как `SHARING-PLAN.md` в корне проекта.
1. `codec.ts` + `codec.test.ts` → `npm test`.
2. `importChannels.ts` + тест.
3. `link.ts` (тонкий DOM-слой).
4. Checkbox (`npm i @radix-ui/react-checkbox`, `src/components/ui/checkbox.tsx`).
5. `ShareChannelsView` + интеграция в SettingsDialog — ручная проверка копирования ссылки.
6. `ImportDialog` + интеграция в App — открыть ссылку в приватном окне, проверить оба режима, очистку hash, битый payload.
7. `npm run lint && npm test && npm run build`.

Шаги 1–2 и 4 независимы; 5 зависит от 1+3+4; 6 — от 1+2+3.

## Верификация

- Юнит-тесты codec и importChannels (Vitest).
- Живая проверка через project skill `verify` (headless Chrome):
  1. Завести 2–3 канала, открыть настройки → «Поделиться», выбрать часть, скопировать ссылку.
  2. Открыть ссылку в чистом профиле/приватном окне: диалог импорта показывает превью; «Добавить» — каналы дописались без дублей; «Заменить» — список заменился, ТВ играет первый канал.
  3. Hash очищен после импорта (F5 не показывает диалог повторно).
  4. Битый payload (`#share=мусор`) — диалога нет, приложение работает.
  5. Ссылка с кириллическими именами каналов — roundtrip без искажений.

## Риски

- **Кириллица в btoa** — только через TextEncoder/TextDecoder, покрыто тестом.
- **StrictMode double-mount** — hash читается в lazy-инициализаторе useState, `clearShareHash` идемпотентна.
- **Clipboard в insecure context** — try/catch + fallback-инпут со ссылкой.
- **Длина ссылки >2000 символов** (~18+ каналов) — предупреждение в UI; `v:1` оставляет путь к сжатию в будущем.
- **«Заменить» ломает текущий канал** — явный `channelSelected` после replace; fallback в tvThunks уже страхует переключение.
- **Публичного деплоя пока нет** — ссылки работают на том origin, где открыто приложение (localhost/будущий хостинг). Деплой — вне рамок этой фичи.
