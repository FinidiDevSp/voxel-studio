<div align="center">

# 🇪🇸 Voxel Studio 4.0 — 8 Cities of Spain & Mega Spain 4×4

### Modular assembling fine pixel-art 3D dioramas (Pure Native WebGL2 · 0 Dependencies)

**8 Cities (72 animated tiles) · Real-time 24h Solar Timelapse · Breaking waves & boat wakes · Mega Spain 4×4 + shareable URLs · Procedural Web Audio · 0 libraries**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Engine-Pure%20WebGL2%20v4%2024h%20+%20Reflections-8b5cf6?style=flat-square)](#engine-architecture-v40)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-22c55e?style=flat-square)](#quick-start)
[![Modular Cities](https://img.shields.io/badge/Cities-8%20Cities%20·%2072%20Tiles-f97316?style=flat-square)](#modular-cities-8--3×3--72-tiles)
[![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 4.0 — San Sebastián 3×3 in daylight (La Concha Bay, Peine del Viento, Kursaal & Zurriola)](assets/donostia-dia-3x3.png)

![Voxel Studio 4.0 — Toledo 3×3 at Golden Hour (Alcázar, Cathedral, Bisagra Gate & Tagus River)](assets/toledo-tarde-3x3.png)

![Voxel Studio 4.0 — Mega Spain 4×4 at Golden Hour (16 landmarks from all 8 cities on one board)](assets/mega-espana-4x4-tarde.png)

![Voxel Studio 4.0 — San Sebastián 3×3 at dusk with glowing Kursaal cubes and Santa Clara lighthouse](assets/donostia-noche-3x3.png)

*Native `1920×1080` captures exported directly from the engine (`📷`) — zero external sprites or libraries.*

</div>

---

## ✨ What's New in v4.0 — 24h Timelapse + Mega Spain 4×4 + San Sebastián + Toledo

- **Continuous 24h Solar Timelapse (`▶24h` + `00:00–24:00` slider):** real 3D sun arc rotating and stretching `2048×2048` shadows across plazas, smooth dawn-to-dusk-to-starry-night skies, and streetlamps, windows, headlights, and Kursaal cubes lighting up progressively with live water reflections.
- **Free Vertical Camera Pitch + Breaking Waves & Boat Wakes:** drag horizontally for 360° orbit and vertically to tilt camera pitch from low rooftop angles to aerial overview; animated foaming coastal waves and V-shaped foam wakes behind every boat, sailboat, and surfer.
- **Live Procedural Web Audio (`🔇`/`🔊`, zero audio files):** tactile Carcassonne tile snap/retract audio, gentle rain/breeze ambience, chimes, and firework pops.
- **"Mix Your Spain" v2 (`3×3` & `Mega Spain 4×4`) + Shareable URLs (`🔗`):** combine 9 or **16 landmarks** from all **72 tiles** across 8 cities with radial slide-out/slide-in swapping, copy a direct shareable URL for your custom board, and export native `1920×1080` PNG postcards (`📷`).

<div align="center">

![Mega Spain 4×4 at night with dynamic lights and 3D fireworks](assets/mega-espana-4x4-noche.png)

![Toledo 3×3 at night with lit Alcázar and medieval bridges reflected in the Tagus River](assets/toledo-noche-3x3.png)

</div>

---

## 🗺️ Modular Cities (8 × 3×3 · 72 Tiles)

- **San Sebastián / Donostia (`DON`, v4.0):** La Concha Bay & Santa Clara Island (rotating lighthouse beam), Peine del Viento with crashing waves & Igueldo funicular, Ondarreta Beach, glowing Kursaal cubes & Zurriola surfers, Town Hall & spinning Alderdi Eder carousel, María Cristina Bridge, Mount Urgull & Old Town, Buen Pastor Cathedral, Victoria Eugenia Theater.
- **Toledo (`TOL`, v4.0):** Hilltop Alcázar of Toledo (4 slate-spire towers), Primada Cathedral, Zocodover Plaza & Arco de la Sangre, San Juan de los Reyes Monastery, Bisagra Gate, Santo Tomé & Jewish Quarter, and reflecting Tagus River spanned by San Martín Bridge, Mirador del Valle, Alcántara Bridge & San Servando Castle.
- **Valencia (`VLC`, v3.0)** · **Granada (`GRX`, v3.0)** · **Seville (`SEV`, v2.2)** · **Bilbao (`BIO`, v2.2)** · **Barcelona (`BCN`, v2.1)** · **Madrid (`MAD`, v2.0)** + all **8 classic v1 dioramas**.

---

## 🚀 Engine Architecture (v4.0)

- **100% custom native WebGL2 renderer (`src/webgl-voxel.js`, zero libraries):** integer fine pixel art (`960×540 ×2 = 1920×1080`, `GL_NEAREST`), adaptive `2048×2048` shadow map (`3×3` & `4×4`), 3-buffer MRT pixel-art post-pass, planar 3D water reflection FBO, 64 live 3D point lights, 3D voxel particle effects (fireworks, fountains, birds, breaking waves, boat wakes), continuous 24h solar interpolation (`src/styles.js`), and procedural Web Audio (`src/audio.js`).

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
