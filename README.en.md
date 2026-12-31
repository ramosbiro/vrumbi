<div align="center">

<img src="imagens/banner-en.png" width="100%" alt="Vrumbi: offline GPS" />

[![version](https://img.shields.io/github/v/release/ramosbiro/mapafull-versoes?label=version&color=FF5B1F)](https://github.com/ramosbiro/mapafull-versoes/releases/latest) ![Android](https://img.shields.io/badge/Android-Wear%20OS-3DDC84?logo=android&logoColor=white) ![languages](https://img.shields.io/badge/languages-18-4FB3F2)

### [⬇️ Download for Android](https://github.com/ramosbiro/mapafull-versoes/releases/latest)
**[Website](https://ramosbiro.github.io/vrumbi/?lang=en)** · [Português](./README.md) · [All releases](https://github.com/ramosbiro/mapafull-versoes/releases) · [Send a suggestion](https://github.com/ramosbiro/vrumbi/issues/new)

</div>

**Vrumbi is a GPS that works offline in 217 countries and territories.** Maps, search and routing live on your device: with no signal, it keeps calculating the way.

<div align="center">

<img src="docs/img/mapa.webp" width="19%" alt="3D map" /> <img src="docs/img/rota.webp" width="19%" alt="Route options" /> <img src="docs/img/nav.webp" width="19%" alt="3D navigation" /> <img src="docs/img/paises.webp" width="19%" alt="Offline maps by country" /> <img src="docs/img/chuva.webp" width="19%" alt="Rain in the map sky" />

<img src="docs/img/camadas.webp" width="19%" alt="Map layers" /> <img src="docs/img/caminhao.webp" width="19%" alt="Truck mode" /> <img src="docs/img/obd.webp" width="19%" alt="Connected car (OBD2)" /> <img src="docs/img/clima.webp" width="19%" alt="Hourly weather" /> <img src="docs/img/treino.webp" width="19%" alt="Workouts and health" />

</div>

## Features
- **Offline maps:** one download per country, with routing, addresses and places
- **3D navigation:** voice, lane guidance, speed cameras and speed limits
- **Truck mode:** height, weight and axle restrictions per country
- **Weather:** average of 6 models, rain radar and official alerts
- **Workouts:** Wear OS app and Health Connect integration
- **Connected car:** diagnostics through a Bluetooth OBD2 adapter
- **Voice assistant:** voice commands with an on-device AI model
- **18 languages**, including right-to-left Arabic

## Technology
JavaScript and Capacitor with native Java and Kotlin code (Android and Wear OS), MapLibre GL, PMTiles, routing with BRouter, OSRM and Valhalla, and a server on Cloudflare Workers and D1.

The offline path is the normal one: each piece of the map comes first from the downloaded package, and the route calculated on the device has the same format as the online one. The server takes no part in the map, the search or the route. The same source builds three apps: this one, [Vrumbi Clima](https://github.com/ramosbiro/vrumbi-clima) and [Vrumbi Treino](https://github.com/ramosbiro/vrumbi-treino).

Architecture, decisions, numbers and limits: **[TECHNOLOGY.md](TECHNOLOGY.md)**

Maps © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## Support
This project is made by one person, in free time, and it is free, with no ads and no accounts. If it was useful to you, your support, of any amount, helps the work to go on. **[Support](https://ramosbiro.github.io/apoio/?lang=en)** (Pix, for Brazilian banks). A star or a report also helps.

---
© 2026 [Leandro Ramos](https://github.com/ramosbiro). All rights reserved. The app's source code is not hosted here.
