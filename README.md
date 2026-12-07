<div align="center">

# 🇪🇸 Voxel Studio 3.0 — Ciudades de España & Mezcla tu España

### Dioramas modulares ensamblables en pixel art 3D fino (WebGL2 nativo · 0 dependencias)

**6 Ciudades (54 piezas animadas) · Reflejos planares 3D en agua · Fuegos artificiales, fuentes y aves · Modo Sandbox «Mezcla tu España» · 0 librerías · 0 sprites · 0 build**

[![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Motor-WebGL2%20v3%20MRT%20+%20Reflejos-8b5cf6?style=flat-square)](#arquitectura-del-motor-v30)
[![Zero Dependencies](https://img.shields.io/badge/Dependencias-0-22c55e?style=flat-square)](#inicio-rápido)
[![Modular Cities](https://img.shields.io/badge/Ciudades-6%20Ciudades%20·%2054%20Tiles-f97316?style=flat-square)](#ciudades-modulares-disponibles-6--3×3)
[![License: MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 3.0 — Valencia 3×3 al atardecer con reflejos reales en el agua](assets/valencia-tarde-3x3.png)

![Voxel Studio 3.0 — Granada 3×3 al atardecer con la Alhambra, Sierra Nevada y el Río Darro](assets/granada-tarde-3x3.png)

![Voxel Studio 3.0 — Modo Mezcla tu España (Alhambra, Sagrada Familia, Guggenheim, Hemisfèric, Giralda, Cibeles y San Mamés)](assets/mix-espana-iconica.png)

![Voxel Studio 3.0 — Valencia 3×3 de noche con fuegos artificiales 3D reflejados en el lago](assets/valencia-noche-3x3.png)

*Capturas nativas `1920×1080` exportadas directamente desde el motor (`📷`) sin sprites ni librerías externas.*

</div>

---

## ✨ Novedades en v3.0 — Motor v3 + Valencia + Granada + «Mezcla tu España»

- **Reflejos planares 3D reales en agua:** pase de reflejo invertido en tiempo real con ondulación pixel art sobre ríos, lagos, mar y estanques (la Ciudad de las Artes, la Torre del Oro, el Guggenheim, el Río Darro y los fuegos artificiales se reflejan en directo sobre el agua).
- **Sistema de partículas voxel 3D en GPU:**
  - **Fuegos artificiales 3D (`🎆`)** con luces puntuales dinámicas que iluminan las fachadas y se reflejan en el agua.
  - **Chorros parabólicos de agua** animados en fuentes (Hemisfèric, Patio de los Leones, Generalife, Plaza de la Virgen).
  - **Bandadas de gaviotas y vencejos** planeando con aleteo animado sobre las torres y costas.
- **Sombras de nubes en movimiento + neblina atmosférica por profundidad:** nubes suaves cruzando la ciudad de día y perspectiva aérea sutil al atardecer, en lluvia o sobre Sierra Nevada.
- **Modo Sandbox «Mezcla tu España» (`MIX`):** combina libremente cualquiera de las **54 piezas modulares** de las 6 ciudades en un solo tablero 3×3, intercambia monumentos en directo con caída animada, prueba presets (*España Icónica*, *Ruta del Agua*, *Norte y Sur*) o genera una mezcla aleatoria (`🎲`) y exporta tu postal `1920×1080` (`📷`).
- **Clic directo en monumentos:** haz clic sobre cualquier pieza del diorama para enfocarla suavemente (o seleccionar el slot en modo `MIX`).

<div align="center">

![Modo Mezcla tu España — Ruta del Agua de noche con reflejos y fuegos artificiales](assets/mix-espana-agua-noche.png)

![Granada 3×3 de noche — Alhambra iluminada, Albaicín, Río Darro y Catedral](assets/granada-noche-3x3.png)

![Sevilla 3×3 al atardecer](assets/sevilla-tarde-3x3.png)

![Bilbao 3×3 de noche](assets/bilbao-noche-3x3.png)

</div>

---

## 🗺️ Ciudades modulares disponibles (6 × 3×3 · 54 piezas)

### 🍊 Valencia 3×3 (`v3.0`)
- **Centro:** **L'Hemisfèric** (ojo blanco sobre lago turquesa con reflejos 3D reales, fuentes parabólicas y kayaks).
- **Frente de agua:** **Palau de les Arts**, **L'Albufera & Barraca Valenciana** (embarcadero y barca albuferenca) y **Puente de l'Assut de l'Or & Museu de les Ciències**.
- **Casco histórico y costa:** **Torres de Serranos**, **Playa de la Malvarrosa** (sombrillas, chiringuito y veleros), **Mercado Central & Lonja de la Seda**, **Catedral & El Miguelete** y **Plaza del Ayuntamiento & Falla** (con Nit del Foc de noche).

### 🏔️ Granada 3×3 (`v3.0`)
- **Centro:** **La Alhambra** en la colina roja de la Sabika (Torre de Comares, Patio de los Arrayanes, Patio de los Leones con chorros de fuente animados y cipreses).
- **Sierra Nevada (telón de fondo nevado):** **Pico Veleta** (con observatorio) y **Pico Mulhacén**, junto a los **Jardines del Generalife** (Patio de la Acequia con surtidores).
- **Ciudad y valle:** **Alcazaba (Torre de la Vela) & Palacio de Carlos V**, **Sacromonte** (casas-cueva blancas en ladera), **Albaicín & Mirador de San Nicolás**, **Carrera del Darro** (río reflectante con puentes de piedra) y **Catedral & Plaza Nueva**.

### 🏛️ Madrid 3×3 (`v2.0`)
Puerta del Sol (Km 0), Gran Vía & Metrópolis, Puerta de Alcalá & Cibeles, Palacio Real & Sabatini, Torres KIO, Plaza de Las Ventas, Plaza Mayor, Estación de Atocha y Parque del Retiro.

### 🌊 Barcelona 3×3 (`v2.1`)
Sagrada Familia, Park Güell, Casa Batlló & Pedrera, Torre Glòries LED, Plaça d'Espanya & Font Màgica, Arc de Triomf, Las Ramblas & Colón, Port Vell & Teleférico y Barceloneta & Torre Vela.

### 🌞 Sevilla 3×3 (`v2.2`)
La Giralda & Catedral, Setas de Sevilla, Real Alcázar & Santa Cruz, Plaza de España, Plaza de la Maestranza, Parque de María Luisa, Puente y Barrio de Triana, Torre del Oro y Puente del Alamillo sobre el Guadalquivir continuo.

### 🌉 Bilbao 3×3 (`v2.2`)
Guggenheim & Puppy, Monte Artxanda & Funicular, Torre Iberdrola, Casco Viejo & Begoña, Estadio de San Mamés (anillo rojo nocturno), Teatro Arriaga, Euskalduna & Grúa Carola, Puente Zubizuri y Puente Colgante con barquilla animada sobre la Ría.

*(Además, los **8 dioramas clásicos v1** siguen disponibles en la pestaña `v1`.)*

---

## 🚀 Arquitectura del motor v3.0

- **WebGL2 nativo 100 % propio (`src/webgl-voxel.js`, 0 dependencias):**
  - Render entero `960×540` (`×2 = 1920×1080`, `HD`) o `640×360` (`×3`, `Retro`) con `GL_NEAREST`.
  - Mapa de sombras reales `2048×2048` + pipeline MRT (color+emisivo, normal, profundidad 16-bit + grupo) para biseles 1 px, contornos tinta 1 px, AO de contacto y bloom Bayer 4×4.
  - **FBO de reflejos planares 3D en agua** + sombras de nubes en movimiento + niebla atmosférica por profundidad.
  - Hasta **64 luces puntuales 3D** en tiempo real (monumentos, farolas, faros de vehículos y explosiones de fuegos artificiales).
  - **Clima reactivo** (`Sol`, `Lluvia`, `Nieve`): nieve en tejados y peatones con abrigo/gorro; lluvia con asfalto mojado y paraguas 3D coloridos.
- **Orquestador modular (`src/world.js` + `src/cities/`):** caché GPU instantánea de las 54 piezas, picker 3D de suelo para clic directo, modo `MIX` sandbox y dos modos `Reel` cinematográficos + exportación directa PNG `1920×1080` (`📷`) y WebM 60 fps (`🎥`).

---

## ⚡ Inicio rápido

Sin `npm install` ni compilación. Solo un servidor estático local:

```bash
git clone https://github.com/FinidiDevSp/voxel-studio.git
cd voxel-studio
python3 serve.py
```

Abre en el navegador: **http://127.0.0.1:5310/**

---

## 🎮 Controles

| Control | Acción |
|---|---|
| **Clic en el diorama** | Enfocar ese monumento (en ciudad) o elegir slot (en `MIX`) |
| **Arrastrar / Rueda** | Rotar 360° la cámara isométrica y hacer zoom suave |
| **`MAD` `BCN` `SEV` `BIO` `VLC` `GRX`** | Cambiar de ciudad con ensamblado animado |
| **`MIX`** | Abrir el modo **Mezcla tu España** (54 piezas, presets y `🎲` aleatorio) |
| **`Día` / `Tarde` / `Noche` / `CRT`** | Cambiar iluminación y cielo en tiempo real |
| **`Sol` / `Lluvia` / `Nieve`** | Activar clima reactivo (paraguas, abrigos, nieve, bruma) |
| **`🎆` / `⚡`** | Activar fuegos artificiales 3D / impulso de fuentes y trenes |
| **`📷` / `🎥`** | Exportar postal PNG nativa `1920×1080` o grabar vídeo WebM 60 fps |

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE) para más detalles.

Hecho por **finidi dev** (`@itsfinidi`).
