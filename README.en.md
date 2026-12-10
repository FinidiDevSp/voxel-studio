<div align="center">

# 🇪🇸 Voxel Studio 5.0 — 10 Cities of Spain, Interactive Map & Drone 3D Mode

### Modular assembling fine pixel-art 3D dioramas (Pure Native WebGL2 · 0 Dependencies)

**10 Cities (90 animated tiles) · Interactive Pixel-Art Spain Map · Real 3D Perspective Drone Mode · High-Detail Micro-Architecture · 24h Solar Timelapse · Mega Spain 4×4 · 0 libraries**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Engine-Pure%20WebGL2%20v5%20Drone%203D%20+%20Reflections-8b5cf6?style=flat-square)](#engine-architecture-v50)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-22c55e?style=flat-square)](#quick-start)
[![Modular Cities](https://img.shields.io/badge/Cities-10%20Cities%20·%2090%20Tiles-f97316?style=flat-square)](#modular-cities-10--3×3--90-tiles)
[![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 5.0 — Interactive Pixel-Art Spain Map with 10 cities and 90 modular tiles](assets/mapa-espana-10.png)

![Voxel Studio 5.0 — Real 3D Perspective Drone Mode flying over Puente de Piedra facing El Pilar Basilica in Zaragoza](assets/modo-dron-zaragoza.png)

![Voxel Studio 5.0 — Zaragoza 3×3 at Golden Hour (El Pilar Basilica, reflecting Ebro River, Puente de Piedra, Torre del Agua & Aljafería)](assets/zaragoza-tarde-3x3.png)

![Voxel Studio 5.0 — Santiago de Compostela 3×3 high-detail diorama (Cathedral & Obradoiro staircase, Camino pilgrims, Hostal, Berenguela & Abastos Market)](assets/santiago-tarde-3x3.png)

*Native `1920×1080` captures exported directly from the engine (`📷`) — zero external sprites or libraries.*

</div>

---

## ✨ What's New in v5.0 — 10 Cities, Spain Map, Drone 3D Mode & Higher Tile Detail

- **Interactive Pixel-Art Spain Map (`🗺️ Mapa` or press `M`):** 3D beveled coastline of Mainland Spain, Balearic Islands, and Canary Islands with major rivers and 10 glowing pins at real geographic coordinates; click any city to assemble it live or jump straight to `MIX 3×3` / `Mega Spain 4×4`.
- **Real 3D Perspective Drone Mode (`Dron 3D` or press `D`):** switch seamlessly between classic orthographic isometric view and a **real 3D perspective camera** (`fov = 44°`) sweeping low between towers and bridges — keeping real-time planar 3D water reflections, `2048×2048` shadows, pixel-art bevels, and outlines intact.
- **2× Micro-Architectural Detail Density per Tile:** new procedural primitives (colonnades, monumental staircases, market stalls, benches, animated Camino pilgrims) packed across every `12×12` tile while staying 100% compatible with "Mix Your Spain" `3×3` and `Mega Spain 4×4`.
- **2 New Monumental Cities (10-City · 90-Tile Milestone):**
  - **Santiago de Compostela (`SCQ`):** Cathedral & double Obradoiro staircase with animated Camino pilgrims, Hostal dos Reis Católicos twin cloisters, Pazo de Raxoi & Berenguela clock tower, San Martín Pinario, Alameda, Abastos Market with stalls, Colegiata & Sar River, Bonaval & Cidade da Cultura.
  - **Zaragoza (`ZAZ`):** Basílica del Pilar with 4 soaring spire towers & 11 multicolored glazed ceramic domes, continuous reflecting Ebro River, Puente de Piedra with 4 bronze lions & city bus, Torre del Agua & Bridge Pavilion, Third Millennium Bridge, Aljafería Palace, La Seo & Hispanidad Fountain, Central Market, El Tubo & Parque Grande.

<div align="center">

![Drone 3D flight over Mega Spain 4×4 at night uniting all 10 cities with 3D fireworks](assets/modo-dron-mega4.png)

![Zaragoza 3×3 at night with El Pilar and Torre del Agua reflected in the Ebro River](assets/zaragoza-noche-3x3.png)

![Santiago de Compostela 3×3 under Galician night rain with pilgrims carrying umbrellas](assets/santiago-lluvia-noche.png)

</div>

---

## 🗺️ Modular Cities (10 × 3×3 · 90 Tiles)

- **Zaragoza (`ZAZ`, v5.0)** · **Santiago de Compostela (`SCQ`, v5.0)** · **San Sebastián (`DON`, v4.0)** · **Toledo (`TOL`, v4.0)** · **Valencia (`VLC`, v3.0)** · **Granada (`GRX`, v3.0)** · **Seville (`SEV`, v2.2)** · **Bilbao (`BIO`, v2.2)** · **Barcelona (`BCN`, v2.1)** · **Madrid (`MAD`, v2.0)** + all **8 classic v1 dioramas**.

---

## 🚀 Engine Architecture (v5.0)

- **100% custom native WebGL2 renderer (`src/webgl-voxel.js`, zero libraries):** integer fine pixel art (`960×540 ×2 = 1920×1080`, `GL_NEAREST`), dual Orthographic Isometric + Real 3D Perspective Drone camera with unified 3D ray picking, adaptive `2048×2048` shadow map (`3×3` & `4×4`), 3-buffer MRT pixel-art post-pass, planar 3D water reflection FBO, 64 live 3D point lights, continuous 24h solar interpolation (`src/styles.js`), procedural pixel-art Spain Map (`src/spain-map.js`), and procedural Web Audio (`src/audio.js`).

---

## ⚡ Quick Start

```bash
git clone https://github.com/FinidiDevSp/voxel-studio.git
cd voxel-studio
python3 serve.py
```

Open **http://127.0.0.1:5310/** in your browser.

---

## 📄 License

Licensed under **MIT**. See [LICENSE](LICENSE). Built by **finidi dev** (`@itsfinidi`).
