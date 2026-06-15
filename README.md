# Pushkara Mithra — Godavari Pushkaralu Police Command Map

A premium, government-grade **GIS command-center map** for the **Godavari Pushkaralu 2027**, built for **Andhra Pradesh Police**. A full-bleed, content-first map of the Godavari delta with a living river, on-demand operational layers (ghats, parking, medical camps, police & help, crowd density, traffic diversions), cinematic camera movement, and the **Pushkara Mithra** assistant.

Built with **Next.js 15 · React 19 · TypeScript · Tailwind CSS · Leaflet (CARTO basemap) · Framer Motion**.

---

## Run it locally

> **`node_modules` is intentionally NOT in this repo** — it's huge and machine-specific. It is rebuilt from `package-lock.json` by `npm install`. This is standard for every Node/Next.js project.

**Prerequisites:** [Node.js](https://nodejs.org) 18.18+ (20 / 22 / 24 all work) and npm.

```bash
# 1. clone
git clone https://github.com/bhavinash64-cpu/PushkaraMithra.git
cd PushkaraMithra

# 2. install dependencies (recreates node_modules from package-lock.json)
npm install

# 3. start the dev server
npm run dev
```

Then open **http://localhost:3000**.

### Other commands

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # lint
```

---

## Environment variables (optional)

The map uses the **tokenless CARTO Voyager** basemap, so it works out of the box with no keys. A Mapbox token is only needed for the optional satellite basemap.

```bash
cp .env.example .env.local   # then fill in if you want it
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | No | Enables the optional Mapbox satellite basemap |

---

## Saving your changes back to GitHub

```bash
git add -A
git commit -m "describe what you changed"
git push
```

---

## Project structure

```
app/                 Next.js app router (layout, page)
components/
  layout/            Header (navbar), ambient background
  map/               CommandMap — the GIS map engine (Leaflet)
  assistant/         Pushkara Mithra chat + launcher
  ui/                Brand marks, search, emergency button
data/                Diversions, places, ghats, parking, medical, police, crowd zones
hooks/               Geolocation, speech recognition
lib/                 Shared types + utils
styles/              Global CSS + the motion/depth system
```

© Andhra Pradesh Police · Godavari Pushkaralu 2027
