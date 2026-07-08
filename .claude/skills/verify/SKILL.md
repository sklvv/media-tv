---
name: verify
description: Как запустить и проверить media-tv вживую (headless Chrome + playwright-core)
---

# Верификация media-tv

GUI-приложение (Vite + React). Поверхность — браузер.

## Запуск

```bash
npm run dev -- --port 5199 --strictPort   # в фоне
```

## Драйвер

Playwright в проекте нет; браузеры ms-playwright не скачаны. Работает
`playwright-core` + системный Chrome:

```bash
cd <scratchpad> && npm i playwright-core
```

```js
import { chromium } from "playwright-core"
const browser = await chromium.launch({ channel: "chrome", headless: true })
```

## Полезные ручки

- Шестерёнка настроек: `getByRole("button", { name: "Настройки" })` (App.tsx).
- Кнопка питания: `getByRole("button", { name: "Питание" })`.
- Состояние/персистентность: `localStorage["media-tv:v1"]` (см. `src/app/persistence.ts`);
  сохранение с дебаунсом 300 мс — после действия ждать ~400 мс перед чтением.
- Вид ТВ: корпус `.tv-case` (классы моделей `tv-model-*`), бренд `.tv-brand`,
  переменные `--tv-*` из `src/index.css`.
- ТВ всегда стартует выключенным; включение — это user gesture (клик по «Питание»).

## Гочи

- Не называть переменную `URL` в скрипте — затенит глобальный конструктор.
- `--strictPort`, чтобы не гадать порт.
