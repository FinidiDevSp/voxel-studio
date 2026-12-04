<div align="center">

# 🇪🇸 Voxel Studio — Edición España

### Motor de dioramas isométricos en pixel art 3D escrito en JavaScript puro

**Cero WebGL · Cero sprites · Cero dependencias · Cero paso de build**

[![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/raster.js)
[![Zero Dependencies](https://img.shields.io/badge/Dependencias-0-22c55e?style=flat-square)](#arquitectura)
[![Software Rasterizer](https://img.shields.io/badge/Motor-Software%203D%20Z--Buffer-8b5cf6?style=flat-square)](#características-del-motor)
[![Scenes](https://img.shields.io/badge/Dioramas-8%20Escenas%20de%20Espa%C3%B1a-f97316?style=flat-square)](#los-8-dioramas)
[![License: MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio — Dioramas 1–4: Plaza de Toros, Patio Andaluz, Chiringuito y Sagrada Familia](assets/dioramas-1-4.png)

![Voxel Studio — Dioramas 5–8: Verbena, Semana Santa, Reyes Magos y El Clásico](assets/dioramas-5-8.png)

*Capturas nativas 1920×1080 exportadas directamente desde el motor (`📷`) sin una sola imagen externa.*

</div>

---

## ✨ Qué es Voxel Studio

**Voxel Studio** es un motor ligero de rasterización 3D isométrica en **JavaScript vanilla** que dibuja miniaturas vivas píxel a píxel sobre un `ImageData` con Z-buffer, luces 3D reales y dithering ordenado Bayer 4×4.

Esta edición inaugural reúne **8 escenas icónicas de España** totalmente interactivas y listas para explorar en el navegador, integrar en tu web o grabar en vídeo a 60 fps exactos.

### 🚀 Características del motor

- **Rasterizador por software 100 % propio (`src/raster.js`):** proyección ortográfica isométrica con rotación libre de cámara **360°** (`yaw`), triángulos y quads 3D con *backface culling* analítico, cilindros, esferas, cápsulas y superficies procedurales.
- **Cielos pixel art dinámicos:** degradados Bayer de 3 paradas, nubes suaves con paralaje, sol o luna creciente con halo, aves planeando, estrellas en cruz, sombra flotante bajo la isla y rejilla CRT.
- **Sombras 3D proyectadas + AO de contacto + Bloom emisivo:** sombras direccionales reales desde `sunDir`, oclusión ambiental en el suelo, luces puntuales/focos 3D en espacio mundo (`wx, wy, wz`) y halos pixelados automáticos en cirios, focos, estrellas y brasas.
- **Placa de museo 3D grabada automáticamente:** placa de latón con fuente bitmap 4×5 montada en el borde frontal de la peana que se reorienta sola al girar la cámara 360°.
- **Exportación integrada 1080p:** descarga en un clic de capturas **PNG 1920×1080** (`📷`) sin borrosidad y grabación directa de clips **WebM 1080p a 60 fps** (`🎥`) desde el navegador.
- **Resolución HD Pixel y Retro (múltiplos enteros exactos de 1080p):**
  - **Hero:** `640×360` (`×3 = 1920×1080`) o `384×216` (`×5 = 1920×1080`).
  - **Cuadrícula 2×2:** `480×270` por celda (`960×540 ×2 = 1920×1080`).
  - **Galería 4×2 (8 escenas a la vez):** `240×270` por celda (`960×540 ×2 = 1920×1080`).
- **Clima y FX procedurales (`src/fx.js`):** lluvia, nieve, salpicaduras, humo/incienso, palmeras y geranios animados a 8 fps, guirnaldas catenarias y fuegos artificiales 3D.

---

## 🗺️ Los 8 dioramas

| # | Diorama | Atmósfera por defecto | Qué incluye en vivo | Acción (`Espacio` / clic) |
|---|---|---|---|---|
| **1** | **Plaza de Toros** | Hora Dorada | Ruedo de albero, barrera roja, tendidos mudéjares con público, bandera ondeando, torero con capote y toro bravo | **¡Olé! Pase** (acelera la embestida y agita las gradas) |
| **2** | **Patio Andaluz** | Sol de Agosto | Paredes encaladas, zócalo de azulejos, fuente central con chorros animados, naranjo, geranios en macetas azules y farolillos | **Pétalos y Luz** (brisa de pétalos de geranio) |
| **3** | **Chiringuito** | Sol de Agosto | Mar turquesa con olas y espuma, arena dorada, chiringuito de cañizo, palmeras, sombrillas y barca de espetos | **Avivar Brasas** (chispas y resplandor 3D en la arena) |
| **4** | **Sagrada Familia** | Hora Dorada | 4 torres fusiformes con pináculos polícromos, torre central con estrella, rosetón/vidrieras, palmera, estanque y grúa en obra | **Iluminar Vidrieras** (pulso de luz en fachada y estrella) |
| **5** | **Verbena** | Noche de Verbena | Plaza nocturna, escenario con luces disco, caseta-barra, guirnaldas de banderines cruzadas y gente bailando | **Fuegos Artificiales** (estallidos 3D iluminando la plaza) |
| **6** | **Semana Santa** | Noche de Verbena | Calle histórica con balcones, paso dorado con palio, candelería encendida en 3D, nazarenos con capirotes y cirios | **Levantá e Incienso** (eleva el paso y lanza humo de incienso) |
| **7** | **Reyes Magos** | Noche + Nieve | Cabalgata navideña, arcos de luces, árbol iluminado, carroza real con estrella de Oriente y Melchor, Gaspar y Baltasar | **Lluvia de Caramelos** (caramelos con física hacia el público) |
| **8** | **El Clásico** | Noche de Verbena | Mini estadio con césped a rayas, porterías, 4 torres de focos 3D, gradas azulgranas vs blancas, marcador y partido en vivo | **¡GOL! y Fuegos** (celebración en gradas, marcador y fuegos) |

---

## 🎨 4 estilos visuales en tiempo real

Cualquier diorama se puede ver simultáneamente bajo **4 motores de iluminación y color** (modo `1×4 Estilos`):

![Sagrada Familia en 4 estilos de iluminación en tiempo real](assets/estilos-4x.png)

1. **Sol de Agosto** — Luz mediterránea nítida sobre tablero claro con sombras añil.
2. **Hora Dorada** — Atardecer cálido con sombras largas violeta y luces doradas.
3. **Noche de Verbena** — Cielo estrellado profundo donde brillan luces puntuales, cirios, brasas y focos.
4. **CRT Ámbar** — Monitor retro de fósforo ámbar monocromo con *scanlines* y dithering.

---

## ⚡ Inicio rápido

No requiere `npm install` ni herramientas de compilación. Solo necesitas un servidor estático local (por ejemplo, el script incluido en Python 3):

```bash
git clone https://github.com/FinidiDevSp/voxel-studio.git
cd voxel-studio
python3 serve.py
```

Abre en el navegador: **http://127.0.0.1:5310/**

> También puedes desplegar la carpeta directamente en **GitHub Pages**, **Cloudflare Pages** o **Vercel** como sitio 100 % estático.

---

## 🎮 Controles y atajos

| Control | Acción |
|---|---|
| **Arrastrar con el ratón** | Rotar la cámara isométrica libremente (360°) |
| **Clic en una celda / `Espacio`** | Disparar la acción interactiva del diorama |
| **Doble clic en una celda** | Abrir ese diorama en modo **Hero** a pantalla completa |
| **Teclas `1` – `8`** | Saltar directamente a cualquiera de los 8 dioramas |
| **Flechas `←` / `→` o `⟲` / `⟳`** | Girar la cámara en pasos fijos |
| **Botón `HD` / `Retro`** | Alternar densidad de píxeles en vivo |
| **Botón `📷` / `🎥`** | Descargar captura PNG 1080p sin suavizado / Grabar clip WebM 1080p a 60 fps |
| **Botón `Reel`** | Reproducir la secuencia automática de 15 s (ideal para vídeo) |

---

## 🔗 Parámetros URL y modo grabación limpia

Pensado para compartir enlaces directos o grabar clips limpios para X/YouTube sin interfaz del navegador:

```text
/?clean=1&demo=1&view=gallery                          # Mosaico 4×2 limpio (los 8 dioramas)
/?clean=1&demo=1&view=quadA                            # 2×2 Bloque A (escenas 1–4 en HD)
/?clean=1&demo=1&view=quadB                            # 2×2 Bloque B (escenas 5–8 en HD)
/?clean=1&demo=1&view=styles&scene=sagrada-familia     # 1 diorama × 4 estilos en vivo
/?clean=1&demo=1&view=hero&scene=clasico&orbit=1       # Hero girando 360°
/?clean=1&demo=1&view=reel                             # Hype Reel automático de 15 s
```

### API determinista (`window.__studio`)

Para captura fotograma a fotograma sin pérdida de cuadros (por ejemplo con Playwright + `ffmpeg` usando `-vf scale=1920:1080:flags=neighbor`):

```js
window.__studio.setView('hero');
window.__studio.setScene('patio-andaluz');
window.__studio.setStyle('noche-verbena');
window.__studio.trigger();
window.__studio.step(1 / 60); // avanza exactamente 1 frame a 60 fps
```

---

## 🗂️ Arquitectura

```text
.
├── index.html                  # Interfaz del estudio y rejillas 4×2 / 2×2 / Hero
├── serve.py                    # Servidor HTTP local sin caché (Python 3)
├── assets/                     # Capturas oficiales para documentación
├── LICENSE                     # Licencia MIT
└── src/
    ├── raster.js               # Motor 3D software: cámara, Z-buffer, luces 3D, dithering, bordes
    ├── styles.js               # 4 atmósferas intercambiables en tiempo real
    ├── fx.js                   # Clima, vegetación, personajes, guirnaldas y fuegos artificiales
    ├── studio.js               # Orquestador multi-vista, cámara 360° y Hype Reel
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

## 🧩 Crea tu propio diorama en 5 minutos

Añadir una escena nueva solo requiere exportar `meta` y `createScene()` en `src/scenes/mi-escena.js` y registrarla en `src/studio.js`:

```js
import { TAG_GROUND } from '../raster.js';

export const meta = {
  id: 'mi-pueblo',
  title: 'Mi Pueblo',
  subtitle: 'Ejemplo mínimo',
  defaultStyle: 'hora-dorada',
  defaultWeather: 'clear',
  actionLabel: 'Acción',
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

¡Las Pull Requests con nuevos rincones, monumentos o fiestas de tu ciudad son más que bienvenidas!

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE) para más detalles.

Hecho por **finidi dev** ([@itsfinidi](https://x.com/itsfinidi)).
