<div align="center">

# 🇪🇸 Voxel Studio 4.0 — 8 Ciudades de España & Mega España 4×4

### Dioramas modulares ensamblables en pixel art 3D fino (WebGL2 nativo · 0 dependencias)

**8 Ciudades (72 piezas animadas) · Ciclo solar 24h en directo · Olas y estelas de barcos · Mega España 4×4 + enlaces compartibles · Audio procedural · 0 librerías**

[![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Motor-WebGL2%20v4%2024h%20+%20Reflejos-8b5cf6?style=flat-square)](#arquitectura-del-motor-v40)
[![Zero Dependencies](https://img.shields.io/badge/Dependencias-0-22c55e?style=flat-square)](#inicio-rápido)
[![Modular Cities](https://img.shields.io/badge/Ciudades-8%20Ciudades%20·%2072%20Tiles-f97316?style=flat-square)](#ciudades-modulares-disponibles-8--3×3)
[![License: MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 4.0 — San Sebastián 3×3 de día (Bahía de La Concha, Peine del Viento, Kursaal y Zurriola)](assets/donostia-dia-3x3.png)

![Voxel Studio 4.0 — Toledo 3×3 al atardecer (Alcázar, Catedral, Puerta de Bisagra y Río Tajo)](assets/toledo-tarde-3x3.png)

![Voxel Studio 4.0 — Mega España 4×4 al atardecer (16 monumentos de las 8 ciudades en un mismo tablero)](assets/mega-espana-4x4-tarde.png)

![Voxel Studio 4.0 — San Sebastián 3×3 al anochecer con el Kursaal iluminado y el faro de Santa Clara](assets/donostia-noche-3x3.png)

*Capturas nativas `1920×1080` exportadas directamente desde el motor (`📷`) sin sprites ni librerías externas.*

</div>

---

## ✨ Novedades en v4.0 — Timelapse 24h + Mega España 4×4 + San Sebastián + Toledo

- **Ciclo solar continuo 24h (`▶24h` + deslizador `00:00–24:00`):** el sol recorre un arco 3D real rotando y alargando las sombras `2048×2048`, el cielo transiciona suavemente del amanecer al atardecer y la noche estrellada, y farolas, ventanas, faros y cubos del Kursaal se encienden progresivamente reflejándose en el agua.
- **Inclinación vertical libre de cámara + olas y estelas de barcos:** arrastra en horizontal para rotar 360° y en vertical para inclinar el ángulo de cámara hasta casi ras de tejados; olas animadas con espuma rompiendo en costa y estelas en V detrás de todos los barcos, veleros y surfistas.
- **Audio procedural interactivo (`🔇`/`🔊`, Web Audio API puro · 0 archivos):** sonido táctil de encaje y retirada de piezas, ambiente sutil de lluvia/brisa, campanadas y fuegos artificiales en directo.
- **«Mezcla tu España» v2 (`3×3` y `Mega España 4×4`) + Enlace compartible (`🔗`):** combina 9 o **16 monumentos** de entre las **72 piezas** de las 8 ciudades con intercambio radial tipo *Carcassonne*, copia la URL exacta de tu tablero para compartirla y exporta tu postal `1920×1080` (`📷`).

<div align="center">

![Mega España 4×4 de noche con luces y fuegos artificiales 3D](assets/mega-espana-4x4-noche.png)

![Toledo 3×3 de noche con el Alcázar y los puentes reflejados en el Tajo](assets/toledo-noche-3x3.png)

</div>

---

## 🗺️ Ciudades modulares disponibles (8 × 3×3 · 72 piezas)

1. **San Sebastián / Donostia (`DON`, v4.0):** Bahía de La Concha & Isla de Santa Clara (faro giratorio), Peine del Viento con olas rompiendo & Funicular de Igueldo, Playa de Ondarreta, Cubos del Kursaal iluminados & surfistas en Zurriola, Ayuntamiento & Tiovivo de Alderdi Eder, Puente de María Cristina sobre el Urumea, Monte Urgull & Parte Vieja, Catedral del Buen Pastor y Teatro Victoria Eugenia.
2. **Toledo (`TOL`, v4.0):** Alcázar de Toledo en alto (4 torres con chapiteles de pizarra), Catedral Primada, Plaza de Zocodover & Arco de la Sangre, Monasterio de San Juan de los Reyes, Puerta de Bisagra, Santo Tomé & Judería, y el Río Tajo reflectante cruzado por el Puente de San Martín, Mirador del Valle y Puente de Alcántara & Castillo de San Servando.
3. **Valencia (`VLC`, v3.0):** L'Hemisfèric, Palau de les Arts, Assut de l'Or & Museu de les Ciències, L'Albufera & Barraca, Torres de Serranos, Malvarrosa, Mercado Central & Lonja, El Miguelete y Plaza del Ayuntamiento con Falla y Nit del Foc.
4. **Granada (`GRX`, v3.0):** La Alhambra (Comares, Arrayanes, Patio de los Leones), Sierra Nevada (Mulhacén y Veleta), Generalife, Alcazaba & Carlos V, Sacromonte, Albaicín & San Nicolás, Carrera del Darro y Catedral.
5. **Sevilla (`SEV`, v2.2):** La Giralda, Setas, Alcázar, Plaza de España, Maestranza, María Luisa y Guadalquivir continuo bajo Triana, Torre del Oro y Alamillo.
6. **Bilbao (`BIO`, v2.2):** Guggenheim & Puppy, Funicular de Artxanda, Torre Iberdrola, Casco Viejo, San Mamés rojo nocturno, Arriaga, Euskalduna, Zubizuri y Puente Colgante animado.
7. **Barcelona (`BCN`, v2.1):** Sagrada Familia, Park Güell, Casa Batlló & Pedrera, Torre Glòries LED, Plaça d'Espanya & Font Màgica, Arc de Triomf, Ramblas & Colón, Port Vell y Barceloneta.
8. **Madrid (`MAD`, v2.0):** Puerta del Sol (Km 0), Gran Vía & Metrópolis, Puerta de Alcalá & Cibeles, Palacio Real & Sabatini, Torres KIO, Las Ventas, Plaza Mayor, Atocha y Retiro.

*(Además, los **8 dioramas clásicos v1** siguen accesibles en `v1`.)*

---

## 🚀 Arquitectura del motor v4.0

- **WebGL2 nativo 100 % propio (`src/webgl-voxel.js`, 0 dependencias):**
  - Render entero `960×540` (`×2 = 1920×1080`, `HD`) o `640×360` (`×3`, `Retro`) con `GL_NEAREST`.
  - Mapa de sombras `2048×2048` con alcance adaptativo (`3×3` y `4×4`) + pipeline MRT (biseles 1 px, contornos tintados 1 px, AO de contacto, bloom Bayer 4×4).
  - **Reflejos planares 3D reales en agua**, sombras de nubes, neblina atmosférica por profundidad, 64 luces puntuales 3D, partículas voxel (fuegos artificiales, fuentes, aves, olas rompiendo y estelas de barcos), ciclo solar continuo 24h (`src/styles.js`) y audio procedural Web Audio (`src/audio.js`).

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
