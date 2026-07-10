# CI + деплой на GitHub Pages и README-витрина

## Контекст

Сейчас у проекта нет публичного репозитория,
живого демо и визуального README — то, что рекрутёр/тимлид смотрит **до** кода.
Цель: публичный GitHub-репозиторий с зелёным CI, работающее демо на GitHub Pages,
README с GIF, скриншотами и секцией о проектных решениях.

Решения:

- **Хостинг** — GitHub Pages через официальный Actions-flow (`actions/deploy-pages`);
  код и демо в одном месте, ноль внешних аккаунтов.
- **CI** — один workflow: job `check` (lint → test → build) на push/PR,
  job `deploy` только на push в `main`.
- **base path** — у Pages URL вида `https://<user>.github.io/media-tv/`, поэтому
  в `vite.config.ts` нужен `base`. Share-ссылки не сломаются: `link.ts` строит их
  из `origin + pathname`, без хардкода корня.
- **Медиа для README** — GIF и скриншоты пишем автоматизированно: headless Chrome
  (playwright-core, как в скилле `verify`) + ffmpeg. Файлы кладём в `docs/media/`
  (коммитятся в репо). Fallback — ручная запись экрана (Cmd+Shift+5) + ffmpeg.

Факты окружения:

- Remote нет, `gh` CLI не установлен, ffmpeg не установлен (есть brew).
- Локальная ветка — `master`; для портфолио переименовать в `main`.
- `.gitignore` уже закрывает `plans/` и `*.local` (настройки Claude не утекут).
  `CLAUDE.md` и `.claude/skills/verify/SKILL.md` затрекана — ок, публиковать не стыдно.

## Prerequisites (однократно)

```bash
brew install gh ffmpeg
gh auth login          # браузерная авторизация
git branch -m master main
gh repo create media-tv --public --source . --push
```

Репозиторий обязательно **публичный** — иначе работодатель не увидит ни код, ни Pages.

## Новые файлы

### 1. `.github/workflows/ci.yml`

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        if: github.ref == 'refs/heads/main'
        with: { path: dist }

  deploy:
    if: github.ref == 'refs/heads/main'
    needs: check
    runs-on: ubuntu-latest
    permissions: { pages: write, id-token: write }
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

После первого пуша включить Pages: Settings → Pages → Source: **GitHub Actions**
(или `gh api repos/{owner}/media-tv/pages -X POST -f build_type=workflow`).

### 2. `docs/media/` — медиа для README

- `demo.gif` — 10–15 сек: включение (CRT-вспышка) → шум → канал → переключение
  CH+ с помехами → OSD громкости. Ширина ~720px, 12–15 fps, палитра через
  ffmpeg `palettegen`/`paletteuse`, цель **< 8 МБ**.
- `model-elektron.png`, `model-rubin.png`, `model-yunost.png` — скриншоты трёх
  моделей корпуса (переключение через `TvModelPicker`).

Скрипт записи — одноразовый, в scratchpad (не в репо): playwright-core поднимает
`npm run dev`, кликает POWER/CH+/VOL+, пишет видео → ffmpeg конвертирует в GIF.
Важно: CRT-анимации, шум и OSD рендерятся локально и в headless выглядят как надо;
если контент YouTube-плеера в headless не воспроизведётся — GIF всё равно
показывает главное (эффекты), либо записать вручную.

## Изменения

### `vite.config.ts`

```ts
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/media-tv/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: { ... },  // как сейчас
}))
```

Vite сам перепишет пути в `index.html` (favicon и т.п.) с учётом `base`.
Проверить `npm run build && npm run preview` — preview откроется на `/media-tv/`.

### `README.md`

Структура после правок:

1. **Шапка**: название + одно предложение → сразу под ним:
   - `[![CI](https://github.com/<user>/media-tv/actions/workflows/ci.yml/badge.svg)](…)`
   - **▶ Живое демо: https://<user>.github.io/media-tv/** — крупной строкой
   - `![Демо](docs/media/demo.gif)`
2. Существующие «Стек», «Команды», «Управление» — почти без изменений
   (в «Команды» дописать, что CI гоняет lint+test+build на каждый пуш).
3. Новая секция **«Модели корпуса»** — таблица 3×1 со скриншотами.
4. Новая секция **«Проектные решения»** (5–6 пунктов, по 1–2 строки: почему
   контракт `TVPlayer` + `PlayerHost`, почему `power` не персистится,
   postMessage-очереди до `player:ready`, share-codec без бэкенда, почему
   синхронные редьюсеры + thunks). Это ответы на вопросы собеседования —
   существующую секцию «Архитектура» сократить/влить сюда, чтобы не дублировать.

`<user>` — подставить реальный GitHub-логин после `gh auth login` (`gh api user -q .login`).

## Порядок работ

1. Prerequisites: brew-пакеты, `gh auth login`, переименование ветки, создание
   публичного репо и первый пуш.
2. `vite.config.ts` (base) + `.github/workflows/ci.yml` → коммит, пуш → включить
   Pages → дождаться зелёного workflow → открыть демо, проверить руками
   (включение, каналы, громкость, настройки, share-ссылка).
3. Записать медиа: playwright-скрипт в scratchpad → ffmpeg → `docs/media/`,
   проверить вес GIF.
4. Переписать README (бейдж, демо-ссылка, GIF, скриншоты, «Проектные решения»).
5. Коммит, пуш → проверить, как README выглядит на GitHub (GIF грузится, бейдж
   зелёный, ссылка на демо работает).

## Верификация

- Workflow зелёный и на push, и на тестовом PR.
- Демо по публичному URL: ТВ включается, YouTube-канал играет, громкость/каналы
  работают, настройки сохраняются после перезагрузки.
- Share-ссылка, созданная **на демо-сайте**, открывается и предлагает импорт
  (проверка `origin+pathname` под subpath).
- README на GitHub: GIF анимируется, все три скриншота видны, бейдж зелёный.
- `git ls-files` не содержит ничего лишнего (settings.local, plans).

## Риски

- **base при переименовании репо** — если репо назвать не `media-tv`, поправить `base`.
- **Первое включение Pages** — до включения Source: GitHub Actions job `deploy`
  упадёт; включить и перезапустить.
- **Headless-запись** — автоплей видео в headless может не сработать; GIF тогда
  делаем на CRT-эффектах/шуме/OSD (главная «вау»-часть) или пишем вручную.
- **Вес GIF** — >10 МБ плохо и для репо, и для загрузки README; держать <8 МБ
  (палитра, fps 12, ширина 720, длительность ≤15 сек).
- **Node в CI** — локально Node 26, в CI ставим 22 LTS (Vite 8 требует ≥22.12);
  если сборка отличается — поднять до 24.
