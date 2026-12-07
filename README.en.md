<div align="center">

# 🇪🇸 Voxel Studio 3.0 — Cities of Spain & Mix Your Spain

### Modular assembling fine pixel-art 3D dioramas (Pure Native WebGL2 · 0 Dependencies)

**6 Cities (54 animated tiles) · Real-time 3D planar water reflections · 3D voxel fireworks, fountains & birds · "Mix Your Spain" Sandbox · 0 libraries · 0 sprites · 0 build step**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Engine-Pure%20WebGL2%20v3%20+%20Reflections-8b5cf6?style=flat-square)](#engine-architecture-v30)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-22c55e?style=flat-square)](#quick-start)
[![Modular Cities](https://img.shields.io/badge/Cities-6%20Cities%20·%2054%20Tiles-f97316?style=flat-square)](#modular-cities-6--3×3--54-tiles)
[![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 3.0 — Valencia 3×3 at Golden Hour with real water reflections](assets/valencia-tarde-3x3.png)

![Voxel Studio 3.0 — Granada 3×3 at Golden Hour with Alhambra, Sierra Nevada & Darro River](assets/granada-tarde-3x3.png)

![Voxel Studio 3.0 — Mix Your Spain Mode (Alhambra, Sagrada Familia, Guggenheim, Hemisfèric, Giralda, Cibeles & San Mamés)](assets/mix-espana-iconica.png)

![Voxel Studio 3.0 — Valencia 3×3 at night with 3D fireworks reflected in the pools](assets/valencia-noche-3x3.png)

*Native `1920×1080` captures exported directly from the engine (`📷`) — zero external sprites or libraries.*

</div>

---

## ✨ What's New in v3.0 — Engine v3 + Valencia + Granada + "Mix Your Spain"

- **Real-time 3D Planar Water Reflections:** a dedicated mirrored WebGL2 reflection pass with pixel-art horizontal wave ripples on rivers, pools, lagoons, and coastlines — reflecting buildings, bridges, night lights, and fireworks in real time.
- **3D Voxel Particle System:**
  - **3D Voxel Fireworks (`🎆`)** with live colored point lights illuminating architecture below and reflecting on water.
  - **Parabolic 3D Fountain Jets** across Valencia, Granada, Madrid, and Seville.
  - **Flocking Voxel Birds** gliding and flapping smoothly above landmarks and coastlines.
- **Drifting Cloud Shadows & Atmospheric Depth Mist:** soft pixel-dithered cloud patches moving across daytime scenes plus subtle aerial perspective haze over rivers, rain, and Sierra Nevada.
- **"Mix Your Spain" Sandbox Mode (`MIX`):** combine any 9 of the **54 modular landmark tiles** across all 6 Spanish cities on one 3×3 board, swap slots live with bouncy drop-in animation, try curated presets (*España Icónica*, *Ruta del Agua*, *Norte y Sur*) or hit random (`🎲`), and export a native `1920×1080` PNG postcard (`📷`).
- **Direct 3D Monument Picking:** click any tile on the board to smoothly zoom into that landmark (or select that slot in `MIX` mode).

<div align="center">

![Mix Your Spain — Ruta del Agua at night with water reflections and 3D fireworks](assets/mix-espana-agua-noche.png)

![Granada 3×3 at night — Lit Alhambra, Albaicín, Darro River & Cathedral](assets/granada-noche-3x3.png)

</div>

---

## 🗺️ Modular Cities (6 × 3×3 · 54 Tiles)

- **Valencia 3×3 (`v3.0`):** L'Hemisfèric reflecting pool, Palau de les Arts, L'Albufera & Barraca Valenciana, Puente de l'Assut de l'Or & Museu de les Ciències, Torres de Serranos, Malvarrosa Beach, Mercado Central & La Lonja, Cathedral & El Miguelete, and Town Hall Plaza with Falla & Nit del Foc fireworks.
- **Granada 3×3 (`v3.0`):** The Alhambra (Comares Tower, Court of the Lions with animated fountain), snow-capped Sierra Nevada (Veleta & Mulhacén), Generalife Gardens, Alcazaba & Palace of Charles V, Sacromonte hillside caves, Albaicín & Mirador de San Nicolás, Carrera del Darro with stone bridges & reflections, and Granada Cathedral.
- **Madrid 3×3 (`v2.0`):** Puerta del Sol (Km 0), Gran Vía & Metrópolis, Puerta de Alcalá & Cibeles, Royal Palace & Sabatini, Torres KIO, Las Ventas, Plaza Mayor, Atocha Station & Retiro Park.
- **Barcelona 3×3 (`v2.1`):** Sagrada Familia, Park Güell, Casa Batlló & Pedrera, LED Torre Glòries, Plaça d'Espanya & Font Màgica, Arc de Triomf, Las Ramblas & Columbus, Port Vell Cable Car & Barceloneta.
- **Seville 3×3 (`v2.2`):** La Giralda & Cathedral, Setas de Sevilla, Real Alcázar, Plaza de España, La Maestranza, María Luisa Park, Triana Bridge, Torre del Oro & Alamillo Bridge over the Guadalquivir River.
- **Bilbao 3×3 (`v2.2`):** Guggenheim & Puppy, Artxanda Funicular, Iberdrola Tower, Casco Viejo, glowing red San Mamés Stadium, Arriaga Theater, Euskalduna, Zubizuri & animated Vizcaya Hanging Bridge over the Ría.

*(All **8 classic v1 dioramas** remain accessible under `v1`.)*

---

## 🚀 Engine Architecture (v3.0)

- **100% custom native WebGL2 renderer (`src/webgl-voxel.js`, zero libraries):**
  - Exact integer fine pixel art (`960×540 ×2 = 1920×1080` in `HD`, `640×360 ×3` in `Retro`, strict `GL_NEAREST`).
  - `2048×2048` directional shadow map + 3-buffer MRT pixel-art post-pass (1px sunlit bevels, 1px tinted outlines, contact AO, hue-shifted cel shading, Bayer 4×4 bloom).
  - **Planar 3D Water Reflection FBO** + drifting cloud shadows + depth-based atmospheric mist.
  - Up to **64 live 3D point lights** (streetlamps, landmarks, vehicle headlights, firework bursts) + reactive weather (`Clear`, `Rain` with 3D umbrellas, `Snow` with coats & snowy roofs).
- **Modular world orchestrator (`src/world.js` + `src/cities/`):** instant GPU cache for all 54 tiles, ground-plane ray picking, `MIX` sandbox, two cinematic Reels, and one-click `1920×1080` PNG (`📷`) / 60 fps WebM (`🎥`) export.

---

## ⚡ Quick Start

Zero `npm install`, zero build step — just serve statically:

```bash
git clone https://github.com/FinidiDevSp/voxel-studio.git
cd voxel-studio
python3 serve.py
```

Open **http://127.0.0.1:5310/** in your browser.

---

## 📄 License

Licensed under **MIT**. See [LICENSE](LICENSE).

Built by **finidi dev** (`@itsfinidi`).
