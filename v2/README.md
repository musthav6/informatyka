# Сторінки уроків v2

React + Vite + Motion + GSAP + Tailwind. Збирається в `../u/` (на сайті — `/informatyka/u/?l=7-13`).

```bash
npm install
npm run dev           # локально (сервер Vite)
npm run build         # → ../u/  (дані з lessons.js, practice/, tests/, qr/ підтягуються самі)
npm run build:single  # → dist-single/index.html — один файл: офлайн-копія
```

Новий урок: `src/lessons/<id>.ts` (+ у `src/lessons/index.ts`), id у `scripts/extract.mjs` і в списку `V2` у `../index.html`.
