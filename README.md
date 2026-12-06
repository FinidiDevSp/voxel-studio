<div align="center">

# 🇪🇸 Voxel Studio 2.2 — Ciudades de España

### Dioramas modulares ensamblables en pixel art 3D fino (WebGL2 nativo · 0 dependencias)

**Madrid · Barcelona · Sevilla · Bilbao (36 piezas animadas) · Clima reactivo y faros nocturnos · 0 librerías · 0 sprites · 0 build**

[![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-GitHub%20Pages-16a34a?style=for-the-badge)](https://finididevsp.github.io/voxel-studio/)
[![Español](https://img.shields.io/badge/Idioma-Espa%C3%B1ol-c60b1e?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/Language-English-1d4ed8?style=for-the-badge)](README.en.md)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square&logo=javascript&logoColor=000)](src/webgl-voxel.js)
[![WebGL2](https://img.shields.io/badge/Motor-WebGL2%20Nativo%20MRT-8b5cf6?style=flat-square)](#arquitectura-del-motor-v20)
[![Zero Dependencies](https://img.shields.io/badge/Dependencias-0-22c55e?style=flat-square)](#inicio-rápido)
[![Modular Cities](https://img.shields.io/badge/Ciudades-4%20Ciudades%203×3-f97316?style=flat-square)](#madrid-33--los-9-tiles-animados)
[![License: MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9?style=flat-square)](LICENSE)

<br>

![Voxel Studio 2.2 — Sevilla 3×3 al atardecer (La Giralda, Plaza de España, Setas y Guadalquivir)](assets/sevilla-tarde-3x3.png)

![Voxel Studio 2.2 — Bilbao 3×3 de noche (Guggenheim, San Mamés rojo, Artxanda y Puente Colgante)](assets/bilbao-noche-3x3.png)

![Voxel Studio 2.2 — Madrid 3×3 al atardecer (Hora Dorada)](assets/madrid-tarde-3x3.png)

![Voxel Studio 2.2 — Barcelona 3×3 al atardecer (Hora Dorada)](assets/barcelona-tarde-3x3.png)

*Capturas nativas `1920×1080` exportadas directamente desde el motor (`📷`) sin sprites ni librerías externas.*

</div>

---

## ✨ Novedades en v2.0 — De dioramas sueltos a ciudades modulares vivas

**Voxel Studio 2.0** evoluciona el proyecto original hacia una serie de **ciudades de España en formato diorama modular 3×3** (estilo *Carcassonne*): cada monumento es una pieza independiente que se desliza por los ejes isométricos y encaja al milímetro con sus vecinas para formar una sola maqueta viva con tráfico, peatones, trenes y agua cruzando el mapa.

La primera entrega de la serie es **Madrid (9 tiles)**, articulada desde la **Puerta del Sol (Km 0)** hacia los ejes de **Gran Vía–Alcalá** y **Castellana–Atocha**. Además, los **8 dioramas clásicos de v1** siguen accesibles en un clic desde la barra superior (`v1`, `1×4`, `Hero`).

<div align="center">

![Madrid 3×3 de noche — Oficinas en Torres KIO, neones de Gran Vía, Cibeles y faros en el asfalto](assets/madrid-noche-3x3.png)

![Barcelona 3×3 de noche — Torre Glòries LED, Font Màgica, Sagrada Familia y costa iluminada](assets/barcelona-noche-3x3.png)

![Madrid 3×3 nevado — Tejados, árboles y plazas con nieve y peatones con abrigo y gorro](assets/madrid-nieve-3x3.png)

![Detalle fino de píxel nocturno en Puerta del Sol, faros de taxis, Metro, Metrópolis y Cibeles](assets/madrid-sol-detalle.png)

</div>

---

## 🗺️ Madrid 3×3 — Los 9 tiles animados

Cada pieza mide `12×12` unidades de mundo y comparte conectores de avenida, aceras y bordillos con sus vecinas:

| Posición | Monumento | Detalle arquitectónico | Animación en vivo |
|---|---|---|---|
| **Centro `(0, 0)`** | **Puerta del Sol (Km 0)** | Real Casa de Correos, torre del reloj, placa del Km 0, Oso y el Madroño, boca del Metro y quiosco castizo | Agujas del reloj, bola dorada con campanadas (`⚡`), peatones y tráfico |
| **Oeste `(-1, 0)`** | **Gran Vía & Metrópolis** | Edificio Metrópolis con cúpula negra y dorada, edificios clásicos y cine con neones pixel art | Taxis blancos con franja roja, autobuses azules EMT y rótulo animado |
| **Este `(+1, 0)`** | **Puerta de Alcalá & Cibeles** | Los 5 arcos de granito con frontón + Fuente de Cibeles en glorieta circular | Chorros de agua 3D animados, foco subacuático y coches rodeando la rotonda |
| **NO `(-1, -1)`** | **Palacio Real & Sabatini** | Fachada de piedra blanca con columnas, frontón y Jardines de Sabatini simétricos | Estanque reflectante con surtidores y paseantes |
| **Norte `(0, -1)`** | **Torres KIO (Castellana)** | Dos torres inclinadas 15° con muro cortina y oficinas iluminadas + obelisco | Balizas rojas parpadeantes en azoteas y tráfico por la Castellana |
| **NE `(+1, -1)`** | **Plaza de Las Ventas** | Ruedo circular neomudéjar en ladrillo rojo, azulejos y torretas con cúpulas | Actividad en el albero y bandera ondeando al viento |
| **SO `(-1, +1)`** | **Plaza Mayor** | Fachadas rojo bermellón, soportales porticados, chapiteles de pizarra, Felipe III y terrazas | Gente paseando por la plaza y luces cálidas bajo los arcos |
| **Sur `(0, +1)`** | **Estación de Atocha** | Nave histórica abovedada en hierro y cristal, pabellones de ladrillo y palmeras interiores | Tren animado entrando y saliendo suavemente por las vías |
| **SE `(+1, +1)`** | **Parque del Retiro** | Estanque turquesa, columnata semicircular de Alfonso XII, embarcadero y arboleda otoñal | 3 barquitas de remos navegando por el estanque y corredores |

---

## 🌊 Barcelona 3×3 — Los 9 tiles animados (`v2.1`)

| Posición | Monumento | Detalle arquitectónico | Animación en vivo |
|---|---|---|---|
| **Centro `(0, 0)`** | **Sagrada Familia** | 4 torres con pináculos polícromos, estrella luminosa de María, vidrieras y estanque | Grúa amarilla en obra girando con bloque y visitantes |
| **NO `(-1, -1)`** | **Park Güell** | Escalinata del Dragón, Sala Hipóstila, banco trencadís multicolor y casetas de Gaudí | Visitantes paseando por la terraza panorámica |
| **Norte `(0, -1)`** | **Casa Batlló & Pedrera** | Tejado de escamas de dragón, balcones modernistas, piedra ondulada y chimeneas | Peatones y tráfico por el Passeig de Gràcia |
| **NE `(+1, -1)`** | **Torre Glòries** | Silueta ojival acristalada + edificio de diseño y jardines urbanos | Bandas LED animadas (azul, magenta y violeta) de noche |
| **Oeste `(-1, 0)`** | **Plaça d'Espanya & Font** | Rotonda centrada, Torres Venecianas de ladrillo rojo, Font Màgica y MNAC | Chorros multicolor y taxis negros/amarillos rodeando la rotonda |
| **Este `(+1, 0)`** | **Arc de Triomf** | Arco neomudéjar en ladrillo rojo, escudo dorado y paseo de palmeras | Peatones cruzando bajo el arco hacia la Ciutadella |
| **SO `(-1, +1)`** | **Las Ramblas & Colón** | Paseo arbolado con puestos de flores y columna de Colón centrada en su rotonda | Taxis negros/amarillos, autobús rojo y paseo central |
| **Sur `(0, +1)`** | **Port Vell & Teleférico** | Mar Mediterráneo continuo, Rambla de Mar de madera y Torre de Jaume I | Cabina roja del teleférico cruzando por el aire y veleros |
| **SE `(+1, +1)`** | **Barceloneta & Torre Vela** | Playa dorada con sombrillas, mar continuo, Torre de Sant Sebastià y silueta de vela | Veleros mediterráneos, paseo marítimo y luces nocturnas |

---

## 🍊 Sevilla 3×3 — Los 9 tiles animados (`v2.2`)

- **Centro:** **La Giralda & Catedral** (torre almohade con Giraldillo dorado girando, Patio de los Naranjos y Metrocentro).
- **Norte:** **Setas de Sevilla** (pasarela panorámica con visitantes), **Real Alcázar & Barrio de Santa Cruz** (muralla almenada y estanque) y **Plaza de España** (semicírculo con dos torres barrocas, canal turquesa y barquita).
- **Centro Oeste/Este:** **Plaza de la Maestranza** (fachada blanca, albero y Puerta del Príncipe) y **Parque de María Luisa** (estanque y pabellón de azulejos).
- **Río Guadalquivir continuo (fila delantera):** **Puente y Barrio de Triana**, **Torre del Oro** y **Puente del Alamillo** con barcos fluviales navegando de extremo a extremo.

## 🌉 Bilbao 3×3 — Los 9 tiles animados (`v2.2`)

- **Centro:** **Museo Guggenheim, Puppy & Araña** (volúmenes de titanio plateado-dorado, estanque con fuentes de fuego nocturnas y perro floral).
- **Norte:** **Monte Artxanda** (**funicular rojo animado** subiendo la ladera verde), **Torre Iberdrola** (oficinas iluminadas de noche) y **Casco Viejo & Begoña** (miradores blancos vascos).
- **Centro Oeste/Este:** **Estadio de San Mamés** (anillo exterior iluminado en rojo vibrante de noche) y **Teatro Arriaga & Arenal** (cúpulas verdes de cobre y quiosco).
- **Ría de Bilbao continua (fila delantera):** **Palacio Euskalduna & Grúa Carola**, **Puente Zubizuri** (arco blanco inclinado) y **Puente Colgante de Vizcaya** (**barquilla transbordadora cruzando animada de orilla a orilla**), con tranvía verde, Bilbobus rojo y barcos por la Ría.

---

## 🚀 Arquitectura del motor v2.0

- **Motor WebGL2 nativo 100 % propio (`src/webgl-voxel.js`, 0 Three.js, 0 librerías):**
  - **Resolución pixel-art fina entera:** renderiza en `960×540` (`×2 = 1920×1080`, modo `HD`) o `640×360` (`×3 = 1920×1080`, modo `Retro`) con filtrado `GL_NEAREST` estricto.
  - **Mapa de sombras reales `2048×2048`:** los edificios, arcos, árboles y torres proyectan sombras 3D reales sobre calles, plazas y edificios vecinos con borde dithered Bayer.
  - **Pipeline MRT de 3 buffers + post-proceso pixel art:** genera biseles luminosos de 1 px en aristas superiores, contornos tintados de 1 px por profundidad/normales, AO de contacto, cel-shading con desplazamiento tonal cálido/frío y bloom pixelado Bayer 4×4.
  - **Materiales procedurales en espacio mundo:** ladrillo madrileño, pizarra, granito, agua animada con destellos y muro cortina con oficinas encendidas aleatoriamente al caer la noche.
  - **Hasta 64 luces puntuales 3D en tiempo real** (farolas, monumentos y **haces de faros dinámicos** en coches, autobuses y tren al anochecer) + 4 atmósferas (`Sol de Agosto`, `Hora Dorada`, `Noche de Verbena`, `CRT Ámbar`).
  - **Clima dinámico real en la escena (`Sol`, `Lluvia`, `Nieve`):** la nieve cubre tejados, árboles y plazas mientras los peatones llevan abrigo, bufanda y gorro de lana; la lluvia oscurece y da reflejos al asfalto y abre paraguas 3D coloridos sobre la gente.
  - **Placa frontal de museo `· MADRID ·`** alineada al píxel (inmune a rotación 360°) + tráfico coherente rodeando Cibeles centrada, girando en T en la Castellana y enlazando Sol–Atocha sin colisiones.
- **Orquestador modular de ciudades (`src/world.js` + `src/cities/`):**
  - Diseñado para ir incorporando nuevas ciudades de España en próximas versiones (`v2.1 Barcelona`, `v2.2 Sevilla`, `v2.3 Valencia`, `v2.4 Bilbao`…).
  - Incluye modo **`Reel`** cinematográfico de 19,5 s y exportación directa en un clic a **PNG `1920×1080`** (`📷`) y **WebM `1920×1080` a 60 fps** (`🎥`).
- **Motor software v1 preservado (`src/raster.js` + `src/scenes/`):** los 8 dioramas originales de España siguen intactos en las vistas `v1`, `1×4` y `Hero`.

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

## 🎮 Controles y parámetros URL

| Control | Acción |
|---|---|
| **Arrastrar con el ratón** | Rotar la cámara isométrica libremente (360°) |
| **Rueda del ratón** | Zoom suave sobre cualquier monumento o sobre Madrid completo |
| **`3×3` / `Separar` / `Km 0`** | Ensamblar Madrid completo, separar las 9 piezas o volver al tile central |
| **Selector de monumento** | Volar suavemente a cualquiera de los 9 tiles de Madrid |
| **`Día` / `Tarde` / `Noche` / `CRT`** | Cambiar el motor de iluminación en directo |
| **`⚡` / `Espacio`** | Activar campanadas de Sol, chorros de Cibeles, tren y ruedo |
| **`📷` / `🎥`** | Exportar PNG nativo `1920×1080` o grabar vídeo WebM 60 fps |

Parámetros URL útiles:
- `?view=city&style=noche-verbena&assemble=assembled` — Madrid 3×3 de noche.
- `?view=city&assemble=exploded&style=sol-agosto` — Las 9 piezas separadas de día.
- `?view=city&tile=sol&style=hora-dorada` — Primer plano en Puerta del Sol (Km 0).
- `?view=reel&clean=1&demo=1&autorecord=19.5` — Modo limpio con grabación automática del Reel.
- `?view=gallery` — Galería clásica v1 (8 dioramas en JS software).

---

## 🗺️ Próximas ciudades (Roadmap)

¿Qué ciudad española quieres ver en la próxima versión `v2.1`? Abre un Issue o responde en X (`@itsfinidi`):
- **Barcelona 3×3** (Sagrada Familia, Casa Batlló, Park Güell, Barceloneta, Torre Glòries…)
- **Sevilla 3×3** (Plaza de España, Giralda, Torre del Oro, Triana, Setas…)
- **Valencia 3×3** (Ciudad de las Artes, Torres de Serranos, Malvarrosa, Miguelete…)
- **Bilbao / Granada / Málaga / Santiago**

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE) para más detalles.

Hecho por **finidi dev** (`@itsfinidi`).
