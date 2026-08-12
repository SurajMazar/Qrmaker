# QR Maker

A small React + antd app to generate QR codes with your own logo in the center and download them
as PNG or SVG. Everything runs client-side — the uploaded image is read as a data URL and never
leaves the browser.

## Features

- URL/text content input
- Upload any image (≤ 2 MB) as the center logo, with adjustable logo size
- Error correction level (L/M/Q/H — keep H when using a logo)
- Size, foreground/background color, border toggle
- Canvas render → PNG download, SVG render → SVG download

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy (Vercel)

`vercel.json` is included (Vite framework preset, `dist` output, SPA rewrite, asset caching).

```bash
npx vercel --prod
```

Or import the repo at vercel.com — no extra configuration needed.
