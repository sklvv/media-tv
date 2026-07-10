# PWA: установка Ретро-ТВ как приложения

## Контекст

Ретро-ТВ — чисто клиентская SPA (React 19 + Redux Toolkit + Vite). Пользователь хочет
установить приложение на телефон/планшет/десктоп, иметь отдельное окно без браузерного UI
и (опционально) доступ к интерфейсу офлайн.

Решения:
- **Генерация SW + манифест** — через `vite-plugin-pwa` (встроенная интеграция с Vite,
  workbox под капотом, auto-update)
- **Иконки** — генерировать PNG из существующего SVG через Sharp-скрипт или ImageMagick
- **Офлайн-стратегия** — precache всех статических ассетов (js, css, html, svg, woff2);
  iframe плееров не кэшируются (они с других origin'ов)

## Новые зависимости

```bash
npm i -D vite-plugin-pwa
# для генерации иконок (опционально):
npm i -D sharp
```

Если `sharp` не подходит — иконки создать вручную (один раз) через любой конвертер
и положить в `public/icons/`.

## Новые файлы

### 1. `public/icons/` — PNG-иконки

Из `favicon.svg` сделать:
- `icon-192x192.png` — основная иконка
- `icon-512x512.png` — для splash screen
- `maskable-icon-512x512.png` — адаптивная под маски Android (с отступом)

Способ генерации (однократный):

```bash
# через sharp скриптом scripts/generate-icons.mjs
# или через ImageMagick:
convert public/favicon.svg -resize 192x192 public/icons/icon-192x192.png
convert public/favicon.svg -resize 512x512 public/icons/icon-512x512.png
```

### 2. `scripts/generate-icons.mjs` (опционально)

Скрипт для автоматической генерации иконок через sharp.

## Изменения

### `vite.config.ts`

Добавить импорт и плагин:

```ts
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['fonts/*'],
      manifest: {
        name: 'Ретро-ТВ',
        short_name: 'Ретро-ТВ',
        description: 'Старый телевизор в браузере с YouTube, Rutube, VK видео',
        theme_color: '#1a1a1a',
        background_color: '#0a0a0a',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/fonts\//,
            handler: 'StaleWhileRevalidate',
          },
        ],
      },
    }),
  ],
})
```

### `index.html`

Добавить мета-теги для iOS (Safari не читает manifest):

```html
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Ретро-ТВ" />
<link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
```

## Порядок работ

1. Установить `vite-plugin-pwa`
2. Сгенерировать иконки в `public/icons/`
3. Прописать `VitePWA` в `vite.config.ts`
4. Обновить `index.html` (iOS мета-теги)
5. `npm run build && npm run preview` — проверить в браузере:
   - Вкладка Application → Manifest — данные манифеста
   - Application → Service Workers — SW зарегистрирован
   - Кнопка «Install» в адресной строке (Chrome)
   - Отключить интернет → страница всё ещё открывается
6. (Опционально) Настроить `beforeinstallprompt` для кастомной кнопки установки

## Верификация

- `npm run build` без ошибок
- В Chrome DevTools → Application → Manifest: отображается вся мета-информация
- В Application → Service Workers: `status #activated`
- Отключить интернет → перезагрузить → интерфейс и шрифты видны, плееры показывают
  «НЕТ СИГНАЛА» (ожидаемо — они с других origin'ов)
- На телефоне: открыть сайт → «Добавить на главный экран» → открывается как приложение
  без адресной строки

## Риски

- **Размер бандла** — `vite-plugin-pwa` добавляет ~4кб к клиентскому бандлу (инжект SW)
- **Кэш SW при разработке** — в `dev` режиме SW не регистрируется (только build);
  если надо тестировать — через `npm run preview`
- **iOS поддержка** — Safari поддерживает SW и manifest, но нет `beforeinstallprompt`;
  установка только через «Поделиться → На экран Домой»; splash screen из `apple-touch-icon`
- **Обновление SW** — `autoUpdate` регистрирует нового воркера без показа диалога;
  если нужен контроль — переключить на `prompt`
- **Older браузеры** — `vite-plugin-pwa` страхуется проверкой поддержки SW
