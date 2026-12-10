<div align="center">

# 🇪🇸 Voxel Studio 5.0 — 10 Ciudades de España, Mapa Interactivo & Modo Dron 3D

### Dioramas modulares ensamblables en pixel art 3D fino (WebGL2 nativo · 0 dependencias)

**10 Ciudades (90 piezas animadas) · Mapa de España interactivo · Modo Dron en perspectiva 3D real · Doble detalle arquitectónico · Ciclo solar 24h · Mega España 4×4 · 0 librerías**

[![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Motor-WebGL2%20v5%20Dron%203D%20+%20Reflejos-8b5cf6?style=flat-square)](#arquitectura-del-motor-v50)
[![Zero Dependencies](https://img.shields.io/badge/Dependencias-0-22c55e?style=flat-square)](#inicio-rápido)
[![Modular Cities](https://img.shields.io/badge/Ciudades-10%20Ciudades%20·%2090%20Tiles-f97316?style=flat-square)](#ciudades-modulares-disponibles-10--3×3--90-piezas)
[![License: MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 5.0 — Mapa Interactivo de España en Pixel Art con las 10 ciudades y 90 piezas modulares](assets/mapa-espana-10.png)

![Voxel Studio 5.0 — Modo Dron 3D en perspectiva real volando sobre el Puente de Piedra frente a la Basílica del Pilar de Zaragoza](assets/modo-dron-zaragoza.png)

![Voxel Studio 5.0 — Zaragoza 3×3 al atardecer (Basílica del Pilar, Río Ebro reflectante, Puente de Piedra, Torre del Agua y Aljafería)](assets/zaragoza-tarde-3x3.png)

![Voxel Studio 5.0 — Santiago de Compostela 3×3 en alta densidad (Catedral y escalinata del Obradoiro, peregrinos, Hostal, Berenguela y Mercado de Abastos)](assets/santiago-tarde-3x3.png)

*Capturas nativas `1920×1080` exportadas directamente desde el motor (`📷`) sin sprites ni librerías externas.*

</div>

---

## ✨ Novedades en v5.0 — 10 Ciudades, Mapa de España, Modo Dron 3D y Alta Densidad

- **Mapa Interactivo de España en Pixel Art (`🗺️ Mapa` o tecla `M`):** silueta biselada en relieve de la Península Ibérica, Islas Baleares e Islas Canarias con ríos y los 10 pines geográficos en su posición real; haz clic en cualquier ciudad para ensamblarla en vivo o salta directo a `MIX 3×3` / `Mega España 4×4`.
- **Modo Dron en Perspectiva 3D Real (`Dron 3D` o tecla `D`):** alterna al instante entre la proyección isométrica ortográfica clásica y una **cámara perspectiva 3D real** (`fov = 44°`) a ras de puentes y torres, manteniendo intactos los reflejos planares 3D en agua, sombras `2048×2048`, biseles y contornos pixel-art.
- **Doble densidad micro-arquitectónica por cuadrícula:** nuevas primitivas procedurales (columnatas, escalinatas monumentales, puestos de mercado, bancos y peregrinos animados del Camino) aprovechando cada baldosa `12×12` con 100 % compatibilidad con «Mezcla tu España» `3×3` y `Mega España 4×4`.
- **Dos nuevas ciudades monumentales (hito de 10 ciudades · 90 piezas):**
  - **Santiago de Compostela (`SCQ`):** Catedral y doble escalinata del Obradoiro con peregrinos animados, Hostal dos Reis Católicos (doble claustro), Pazo de Raxoi y Torre da Berenguela, San Martín Pinario, Alameda, Mercado de Abastos con puestos, Colegiata y Río Sar, Bonaval y Cidade da Cultura.
  - **Zaragoza (`ZAZ`):** Basílica del Pilar con sus 4 torres y 11 cúpulas de cerámica policromada, Río Ebro continuo con reflejos 3D reales, Puente de Piedra con sus 4 leones de bronce y bus urbano, Torre del Agua y Pabellón Puente, Puente del Tercer Milenio, Palacio de la Aljafería, La Seo y Fuente de la Hispanidad, Mercado Central, El Tubo y Parque Grande.

<div align="center">

![Modo Dron 3D sobre Mega España 4×4 de noche reuniendo las 10 ciudades con fuegos artificiales](assets/modo-dron-mega4.png)

![Zaragoza 3×3 de noche con los reflejos de la Basílica del Pilar y la Torre del Agua en el Ebro](assets/zaragoza-noche-3x3.png)

![Santiago de Compostela 3×3 bajo lluvia gallega nocturna con peregrinos con paraguas](assets/santiago-lluvia-noche.png)

</div>

---

## 🗺️ Ciudades modulares disponibles (10 × 3×3 · 90 piezas)

1. **Zaragoza (`ZAZ`, v5.0):** Basílica del Pilar (4 torres + 11 cúpulas policromadas), Puente de Piedra & 4 leones, Torre del Agua & Pabellón Puente, Puente del Tercer Milenio sobre el Río Ebro continuo, Palacio de la Aljafería, La Seo & Fuente de la Hispanidad, Mercado Central & Muralla Romana, Plaza de España & El Tubo y Parque Grande Labordeta.
2. **Santiago de Compostela (`SCQ`, v5.0):** Catedral & Plaza del Obradoiro (doble escalinata y peregrinos), Hostal dos Reis Católicos, Pazo de Raxoi & Torre da Berenguela, San Martín Pinario, Parque de la Alameda, Mercado de Abastos, Colegiata & Río Sar, Bonaval & CGAC y Cidade da Cultura.
3. **San Sebastián / Donostia (`DON`, v4.0):** Bahía de La Concha & Isla de Santa Clara, Peine del Viento con olas & Igueldo, Ondarreta, Kursaal iluminado & surfistas en Zurriola, Ayuntamiento & Tiovivo, Puente de María Cristina, Urgull, Buen Pastor y Victoria Eugenia.
4. **Toledo (`TOL`, v4.0):** Alcázar de 4 torres, Catedral Primada, Zocodover & Arco de la Sangre, San Juan de los Reyes, Puerta de Bisagra, Santo Tomé & Judería y Río Tajo bajo los puentes de San Martín y Alcántara.
5. **Valencia (`VLC`, v3.0):** L'Hemisfèric, Palau de les Arts, Assut de l'Or & Museu de les Ciències, L'Albufera, Torres de Serranos, Malvarrosa, Mercado Central & Lonja, El Miguelete y Ayuntamiento con Falla y Nit del Foc.
6. **Granada (`GRX`, v3.0):** La Alhambra, Sierra Nevada (Mulhacén y Veleta), Generalife, Alcazaba & Carlos V, Sacromonte, Albaicín & San Nicolás, Carrera del Darro y Catedral.
7. **Sevilla (`SEV`, v2.2):** La Giralda, Setas, Alcázar, Plaza de España, Maestranza, María Luisa y Guadalquivir continuo bajo Triana, Torre del Oro y Alamillo.
8. **Bilbao (`BIO`, v2.2):** Guggenheim & Puppy, Funicular de Artxanda, Torre Iberdrola, Casco Viejo, San Mamés, Arriaga, Euskalduna, Zubizuri y Puente Colgante.
9. **Barcelona (`BCN`, v2.1):** Sagrada Familia, Park Güell, Casa Batlló & Pedrera, Torre Glòries LED, Plaça d'Espanya & Font Màgica, Arc de Triomf, Ramblas & Colón, Port Vell y Barceloneta.
10. **Madrid (`MAD`, v2.0):** Puerta del Sol (Km 0), Gran Vía & Metrópolis, Puerta de Alcalá & Cibeles, Palacio Real & Sabatini, Torres KIO, Las Ventas, Plaza Mayor, Atocha y Retiro.

*(Además, los **8 dioramas clásicos v1** siguen accesibles en `v1`.)*

---

## 🚀 Arquitectura del motor v5.0

- **WebGL2 nativo 100 % propio (`src/webgl-voxel.js`, 0 dependencias):**
  - Render entero `960×540` (`×2 = 1920×1080`, `HD`) o `640×360` (`×3`, `Retro`) con `GL_NEAREST`.
  - **Cámara dual ortográfica isométrica + perspectiva 3D real (`Dron 3D`)** con raycasting 3D exacto en ambos modos.
  - Mapa de sombras `2048×2048` adaptativo (`3×3` y `4×4`) + pipeline MRT (biseles 1 px, contornos tintados 1 px, AO de contacto, bloom Bayer 4×4).
  - **Reflejos planares 3D reales en agua**, ciclo solar continuo 24h (`src/styles.js`), 64 luces puntuales 3D, partículas voxel (fuegos, fuentes, aves, olas, estelas, clima reactivo), mapa procedural pixel-art (`src/spain-map.js`) y audio procedural Web Audio (`src/audio.js`).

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

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE).

Hecho por **finidi dev** (`@itsfinidi`).
