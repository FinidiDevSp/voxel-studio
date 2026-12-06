<div align="center">

# 🇪🇸 Voxel Studio 2.2 — Cities of Spain

### Modular assembling fine pixel-art 3D dioramas (Pure Native WebGL2 · 0 Dependencies)

**Madrid · Barcelona · Seville · Bilbao (36 animated tiles) · Reactive weather & night headlights · 0 libraries · 0 sprites · 0 build step**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Engine-Pure%20WebGL2%20MRT-8b5cf6?style=flat-square)](#engine-architecture-v20)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-22c55e?style=flat-square)](#quick-start)
[![Modular Cities](https://img.shields.io/badge/Cities-4%20Cities%203×3-f97316?style=flat-square)](#madrid-33--9-animated-tiles)
[![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 2.2 — Seville 3×3 at Golden Hour](assets/sevilla-tarde-3x3.png)

![Voxel Studio 2.2 — Bilbao 3×3 at night](assets/bilbao-noche-3x3.png)

![Voxel Studio 2.2 — Madrid 3×3 at Golden Hour](assets/madrid-tarde-3x3.png)

![Voxel Studio 2.2 — Barcelona 3×3 at Golden Hour](assets/barcelona-tarde-3x3.png)

*Native `1920×1080` captures exported directly from the engine (`📷`) — zero external sprites or libraries.*

</div>

---

## ✨ What's New in v2.0 — Modular Living Cities

**Voxel Studio 2.0** evolves the project into a **Cities of Spain 3×3 modular diorama series** (*Carcassonne*-style): each landmark is built as an independent tile that slides in along the isometric axes and snaps flush with its neighbors into one living miniature city with cross-tile traffic, pedestrians, trains, and animated water.

Episode #1 is **Madrid (9 tiles)**, radiating outward from **Puerta del Sol (Km 0)** along the **Gran Vía–Alcalá** and **Castellana–Atocha** axes. All **8 classic v1 dioramas** remain accessible in one click via the top toolbar (`v1`, `1×4`, `Hero`).

<div align="center">

![Madrid 3×3 at night — Lit office windows on Torres KIO, Gran Vía neons, Cibeles & car headlights](assets/madrid-noche-3x3.png)

![Barcelona 3×3 at night — Glowing LED Torre Glòries, Font Màgica, Sagrada Familia & moonlit coast](assets/barcelona-noche-3x3.png)

![Madrid 3×3 in winter snow — Snowy roofs, trees, plazas and pedestrians in coats & wool hats](assets/madrid-nieve-3x3.png)

![Fine pixel-art night close-up of Puerta del Sol, taxi headlight beams, Metro, Metrópolis & Cibeles](assets/madrid-sol-detalle.png)

</div>

---

## 🗺️ Madrid 3×3 — 9 Animated Tiles

| Grid Slot | Landmark | Architectural Detail | Live Animation |
|---|---|---|---|
| **Center `(0, 0)`** | **Puerta del Sol (Km 0)** | Real Casa de Correos, clock tower, golden Km 0 plaque, Bear & Strawberry Tree statue, glass Metro entrance | Moving clock hands, chiming golden ball (`⚡`), strolling pedestrians |
| **West `(-1, 0)`** | **Gran Vía & Metrópolis** | Edificio Metrópolis black-and-gold ribbed cupola, classic townhouses & pixel-art theater neons | White-and-red Madrid taxis, blue city buses & animated marquee |
| **East `(+1, 0)`** | **Puerta de Alcalá & Cibeles** | 5 granite arches with pediment + Cibeles marble fountain in circular roundabout | Animated 3D water jets, underwater glow & circling traffic |
| **NW `(-1, -1)`** | **Royal Palace & Sabatini** | Colmenar stone facade, colonnade & geometric Sabatini Gardens | Shimmering reflecting pool with fountain jets & visitors |
| **North `(0, -1)`** | **Torres KIO (Castellana)** | Iconic twin 15° leaning towers with office curtain-wall grid + obelisk | Blinking red rooftop beacons & Castellana avenue traffic |
| **NE `(+1, -1)`** | **Las Ventas Bullring** | Circular Neo-Mudéjar red brick arena with blue-and-white ceramic domes | Animated arena motion & waving flag |
| **SW `(-1, +1)`** | **Plaza Mayor** | Vermilion brick facades, granite arcades, slate spires, Felipe III statue & café umbrellas | Strolling crowds & warm arcade lighting |
| **South `(0, +1)`** | **Atocha Station** | Vaulted iron-and-glass historic train shed, brick wings & indoor tropical palms | Animated high-speed train gliding smoothly in and out |
| **SE `(+1, +1)`** | **Retiro Park** | Turquoise boating lake, Alfonso XII semicircular colonnade, wooden pier & autumn foliage | 3 animated rowboats gliding on the water & joggers |

---

## 🚀 Engine Architecture (v2.0)

- **100% custom native WebGL2 renderer (`src/webgl-voxel.js`, zero Three.js, zero dependencies):**
  - **Integer-scaled fine pixel art:** renders into `960×540` (`×2 = 1920×1080`, `HD`) or `640×360` (`×3 = 1920×1080`, `Retro`) with strict `GL_NEAREST` scaling.
  - **Real `2048×2048` directional shadow map:** buildings, arches, trees, and leaning towers cast crisp 3D shadows across streets and neighboring tiles with Bayer-dithered edges.
  - **3-buffer MRT pixel-art post-pass:** 1px sunlit architectural bevels on top edges, 1px tinted ink outlines from 16-bit depth & normals, contact AO, warm/cool hue-shifted cel shading, and Bayer 4×4 emissive bloom.
  - **Procedural world-space materials:** brick courses, slate roofs, granite slabs, rippled water with specular glints, and curtain-wall glass with individually lit night office windows.
  - **Up to 64 live 3D point lights** (streetlamps, landmarks, and **live vehicle/train headlight beams** lighting up the asphalt at night) + 4 live atmospheres (`Sol de Agosto`, `Hora Dorada`, `Noche de Verbena`, `CRT Ámbar`).
  - **Dynamic weather affecting the world (`Clear`, `Rain`, `Snow`):** snow accumulates on roofs, trees and plazas while pedestrians wear coats, scarves and wool hats; rain creates wet reflective asphalt and gives pedestrians colorful 3D umbrellas.
  - **Pixel-aligned `· MADRID ·` museum brass plaque** + coherent traffic curving cleanly around centered Cibeles roundabout, Castellana T-junction, and Sol–Atocha shuttle.
- **Modular city framework (`src/world.js` + `src/cities/`):** built to expand with upcoming Spanish cities (`v2.1 Barcelona`, `v2.2 Seville`, `v2.3 Valencia`, `v2.4 Bilbao`…), plus built-in 19.5s cinematic `Reel` mode and one-click `1920×1080` PNG (`📷`) / 60 fps WebM (`🎥`) export.
- **Classic v1 software rasterizer preserved (`src/raster.js` + `src/scenes/`):** all 8 original Spain dioramas remain available under `v1`, `1×4`, and `Hero`.

---

## ⚡ Quick Start

Zero `npm install`, zero build tools — just serve statically:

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
