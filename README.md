# Secret Santa for Mahima 🎄

A 100% 3D, mobile-first interactive Christmas "Secret Santa" web experience built with **Vite + React + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`, `three`)**.

## Quick Start

```bash
npm install
npm run dev
```

## Antigravity Handoff Checklist

1. **Add your 18 real photos:** Drop `photo-1.jpg` through `photo-18.jpg` into `public/images/`. Any missing photo automatically renders a high-res festive Canvas placeholder without console errors.
2. **Customize titles & captions:** Edit `src/data/photos.ts` (look for `// TODO (Antigravity):`).
3. **Fine-tune scene copy or pacing:** Edit `src/config/sceneConfig.ts`.
4. **Deploy statically:** Run `npm run build`. The `dist/` folder uses `base: './'` and deploys cleanly to both **Vercel** and **GitHub Pages**.
