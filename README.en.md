<div align="center">

# 🇪🇸 Voxel Studio — Spain Edition

### A pure JavaScript isometric 3D pixel-art diorama engine

**Zero WebGL · Zero sprites · Zero dependencies · Zero build step**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/raster.js)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-22c55e?style=flat-square)](#architecture)
[![Software Rasterizer](https://img.shields.io/badge/Engine-Software%203D%20Z--Buffer-8b5cf6?style=flat-square)](#engine-highlights)
[![Scenes](https://img.shields.io/badge/Dioramas-8%20Spanish%20Scenes-f97316?style=flat-square)](#the-8-dioramas)
[![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio — Dioramas 1–4: Plaza de Toros, Patio Andaluz, Chiringuito & Sagrada Familia](assets/dioramas-1-4.png)

![Voxel Studio — Dioramas 5–8: Verbena, Semana Santa, Reyes Magos & El Clásico](assets/dioramas-5-8.png)

*Native 1920×1080 nearest-neighbor captures exported straight from the engine (`📷`) with zero external image assets.*

</div>

---

## ✨ What is Voxel Studio?

**Voxel Studio** is a lightweight isometric 3D software rasterizer written in **vanilla JavaScript** that renders living pixel-art dioramas directly into `ImageData` with a world-space Z-buffer, dynamic 3D lighting, and Bayer 4×4 ordered dithering.

This inaugural edition showcases **8 iconic Spanish scenes**, completely interactive in the browser, rotatable in 360°, and ready for crisp integer-scaled 60 fps video capture.

### 🚀 Engine Highlights

- **Custom 3D software rasterizer (`src/raster.js`):** orthographic isometric camera with free **360° yaw rotation**, analytical backface-culled triangles/quads, cylinders, spheres, capsules, and procedural island cutaways.
- **Dynamic pixel-art skies:** 3-stop Bayer gradients, drifting parallax clouds, dithered sun or crescent moon halos, gliding birds, twinkling cross-stars, floating drop-shadow, and CRT horizon grid.
- **Real-time 3D cast shadows, contact AO & emissive bloom:** directional sun shadows projected from `sunDir`, ground contact occlusion, world-space 3D point/spot lights, and automatic Bayer-dithered glow halos around candles, floodlights, stars, and embers.
- **Automatic 3D engraved brass plaque:** pixel bitmap lettering mounted right on the front plinth edge, auto-orienting cleanly as you rotate 360°.
- **Built-in 1080p exporter:** one-click crisp **1920×1080 PNG** capture (`📷`) and live **1080p 60 fps WebM** video recording (`🎥`) straight from the browser.
- **HD Pixel & Retro presets (exact integer multiples of 1080p):**
  - **Hero:** `640×360` (`×3 = 1920×1080`) or `384×216` (`×5 = 1920×1080`).
  - **2×2 Quad:** `480×270` per cell (`960×540 ×2 = 1920×1080`).
  - **4×2 Gallery (all 8 live):** `240×270` per cell (`960×540 ×2 = 1920×1080`).
- **Procedural weather & FX (`src/fx.js`):** rain, snow, splash rings, rising smoke/incense, 8 fps swaying foliage, catenary festoon lights, and 3D particle fireworks.

---

## 🗺️ The 8 Dioramas

| # | Diorama | Default Mood | Live Details | Interactive Action (`Space` / click) |
|---|---|---|---|---|
| **1** | **Plaza de Toros** | Golden Hour | Golden *albero* ring, red barrier, tiered brick stands with crowd, waving flag, matador with cape & charging bull | **¡Olé! Pass** (fast pass & cheering stands) |
| **2** | **Patio Andaluz** | August Sun | Whitewashed walls, blue/yellow tilework, animated stone fountain, orange tree, potted geraniums & lanterns | **Petals & Light** (drifting geranium petals) |
| **3** | **Chiringuito** | August Sun | Turquoise waves & sea foam, golden sand, thatched beach bar, swaying palms, umbrellas & grilling *espetos* boat | **Stoke Embers** (3D orange glow & rising sparks) |
| **4** | **Sagrada Familia** | Golden Hour | Four fluted spires with polychrome pinnacles, central star tower, glowing stained glass, palm, pond & construction crane | **Light Stained Glass** (radiant facade & star pulse) |
| **5** | **Verbena** | Festival Night | Night street party, disco-lit stage, striped bar stall, criss-crossing festoon flags & dancing crowd | **Fireworks** (3D bursts lighting up the square) |
| **6** | **Semana Santa** | Festival Night | Historic cobbled street & balconies, golden canopy float with 3D flickering candles & robed *nazarenos* | **Levantá & Incense** (float lift & rising incense) |
| **7** | **Reyes Magos** | Night + Snow | Christmas parade, light arches, lit tree, golden Three Kings float with Star of Bethlehem & Melchor, Gaspar, Baltasar | **Candy Rain** (physics-driven candy shower) |
| **8** | **El Clásico** | Festival Night | Striped stadium pitch, netted goals, 4 3D floodlight towers, blue-red vs white stands, live scoreboard & match | **GOAL & Fireworks** (crowd jump & celebration) |

---

## 🎨 4 Real-Time Lighting Themes

Render any diorama simultaneously across **4 live atmosphere presets** (`1×4 Estilos` view):

![Sagrada Familia in 4 real-time lighting styles](assets/estilos-4x.png)

1. **Sol de Agosto (August Sun)** — Crisp daylight drafting board with cool indigo shadows.
2. **Hora Dorada (Golden Hour)** — Warm sunset glow with long violet shadows.
3. **Noche de Verbena (Festival Night)** — Deep starry night where point lights, candles, embers, and floodlights shine.
4. **CRT Ámbar (Amber CRT)** — Monochrome phosphor-amber retro terminal with scanlines and dithering.

---

## ⚡ Quick Start

No `npm install`, no bundler, no build step. Serve statically with Python 3 (or any static server):

```bash
git clone https://github.com/FinidiDevSp/voxel-studio.git
cd voxel-studio
python3 serve.py
```

Open **http://127.0.0.1:5310/** in your browser.

> Ready to deploy directly as static files on **GitHub Pages**, **Cloudflare Pages**, or **Vercel**.

---

## 🎮 Controls & Shortcuts

| Input | Action |
|---|---|
| **Drag horizontally** | Smooth 360° isometric camera orbit |
| **Click cell / `Space`** | Trigger the diorama's interactive action |
| **Double-click cell** | Open that diorama full-screen in **Hero** view |
| **Keys `1` – `8`** | Jump straight to any of the 8 dioramas |
| **Arrow keys `←` / `→` or `⟲` / `⟳`** | Snap camera rotation |
| **`HD` / `Retro` button** | Toggle pixel density live |
| **`📷` / `🎥` buttons** | Export crisp 1080p PNG / Record 1080p 60 fps WebM clip |
| **`Reel` button** | Play the automated 15 s showcase reel |

---

## 🔗 URL Parameters & Deterministic 60 fps Recording API

```text
/?clean=1&demo=1&view=gallery                          # Clean 4×2 mosaic (all 8 scenes)
/?clean=1&demo=1&view=quadA                            # Clean 2×2 Block A (scenes 1–4 in HD)
/?clean=1&demo=1&view=quadB                            # Clean 2×2 Block B (scenes 5–8 in HD)
/?clean=1&demo=1&view=styles&scene=sagrada-familia     # Same diorama in 4 styles live
/?clean=1&demo=1&view=hero&scene=clasico&orbit=1       # Fullscreen Hero with 360° orbit
/?clean=1&demo=1&view=reel                             # Automated 15 s Hype Reel
```

Deterministic stepping hook (`window.__studio`) for crisp nearest-neighbor video capture (`ffmpeg -vf scale=1920:1080:flags=neighbor`):

```js
window.__studio.setView('hero');
window.__studio.setScene('patio-andaluz');
window.__studio.setStyle('noche-verbena');
window.__studio.trigger();
window.__studio.step(1 / 60);
```

---

## 🗂️ Architecture

```text
.
├── index.html                  # Studio shell & 4×2 / 2×2 / Hero grids
├── serve.py                    # Zero-dependency local HTTP server (Python 3)
├── assets/                     # Official README screenshots
├── LICENSE                     # MIT License
└── src/
    ├── raster.js               # Pure JS 3D software rasterizer, Z-buffer, 3D lights, dithering
    ├── styles.js               # 4 live lighting & color-grading presets
    ├── fx.js                   # Weather, foliage, characters, string lights & 3D fireworks
    ├── studio.js               # Multi-viewport orchestrator, 360° camera & Hype Reel
    └── scenes/
        ├── plaza-toros.js      # 1 · Plaza de Toros
        ├── patio-andaluz.js    # 2 · Patio Andaluz
        ├── chiringuito.js      # 3 · Chiringuito
        ├── sagrada-familia.js  # 4 · Sagrada Familia
        ├── verbena.js          # 5 · Verbena
        ├── semana-santa.js     # 6 · Semana Santa
        ├── reyes-magos.js      # 7 · Reyes Magos
        └── clasico.js          # 8 · El Clásico
```

---

## 🧩 Build Your Own Diorama in 5 Minutes

Export `meta` and `createScene()` from `src/scenes/my-scene.js` and register it in `src/studio.js`:

```js
import { TAG_GROUND } from '../raster.js';

export const meta = {
  id: 'my-town',
  title: 'My Town',
  subtitle: 'Minimal scene',
  defaultStyle: 'hora-dorada',
  defaultWeather: 'clear',
  actionLabel: 'Action',
};

export function createScene() {
  return {
    trigger() {},
    update(dt, demo) {},
    render(rc, time, weather) {
      rc.drawIsland(5, 5, 1, (x, y, ix, iy) => ({
        color: rc.shadeColor([210, 190, 150], 0, 0, 1, ix, iy, 0),
        tag: TAG_GROUND,
      }));
      rc.drawBox(-1.5, -1.5, 0, 1.5, 1.5, 2.5, [242, 236, 224]);
      rc.addLight(0, 2, 2, 5, [255, 210, 120], 1.0);
      rc.applyLights();
      rc.applyOutlines();
    },
  };
}
```

Pull requests adding landmarks, plazas, or local traditions from your hometown are very welcome!

---

## 📄 License

Released under the **MIT License**. See [LICENSE](LICENSE) for details.

Built by **finidi dev** ([@itsfinidi](https://x.com/itsfinidi)).
