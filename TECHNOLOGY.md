# Vrumbi: how it is made

[Português](TECNOLOGIA.md) · [Back to the README](README.en.md)

Vrumbi is a GPS for Android and Wear OS whose maps, search and routing work with no internet. The hard part is not storing a map on the phone. It is making the offline path the normal path: the same style, the same route format and the same instructions, even when the phone shows signal and nothing arrives.

The source code is closed. This document describes the architecture and the decisions, based on version 0.284.0.

## Stack

| Layer | Technology | Why |
|---|---|---|
| Interface and rules | JavaScript (ES modules), Vite | One core for three applications, with no interface framework in the navigation screen |
| Android shell | Capacitor 8 | Keeps the web core and allows native plugins where Android requires them |
| Native code | Java and Kotlin | Location in the background, downloads, sensors, widgets, camera, Health Connect |
| Map | MapLibre GL JS | Vector map with 3D buildings, drawn by the GPU |
| Offline map | PMTiles, built with tilemaker | One file per region, read by byte ranges, with no tile server |
| Offline routing | BRouter, inside the app | Open source, with compact data in blocks of 5 by 5 degrees |
| Online routing | OSRM and Valhalla | One answers fast, the other accepts route preferences |
| 3D and sky | Three.js and WebGL | Position models, clouds and rain in perspective |
| Voice | Rules, LiteRT and LiteRT-LM | Commands and the optional language model run on the device |
| Watch | Kotlin, Health Services, Wearable Data Layer | Heart rate measured by the watch, state shared with the phone |
| Server | Cloudflare Workers and D1 | Small, with no machine to maintain |

## Architecture

```mermaid
flowchart LR
  UI["Interface (WebView)"] --> CORE["Core in JavaScript"]
  CORE --> MAP["MapLibre GL"]
  MAP --> PROTO["Own tile protocol"]
  PROTO --> PACK["Offline package (PMTiles)"]
  PROTO --> NET["Online tiles"]
  CORE --> ROUTE["Route comparison"]
  ROUTE --> BR["BRouter on the device"]
  ROUTE --> SRV["OSRM and Valhalla"]
  CORE --> SEARCH["Search (Web Worker)"]
  CORE --> NATIVE["Native plugins and services"]
  NATIVE --> WATCH["Wear OS app"]
  CORE --> API["Vrumbi server"]
```

The core is a web application that runs inside the app. It decides; the native plugins execute what a page cannot do: keep the GPS on with the screen off, download large files, read sensors, talk to the watch and draw widgets.

The server is not in the path of the map, the search or the route. It gathers official warnings, keeps the alerts that users send about the road and stores place reviews. Without it, navigation still works.

## Engineering decisions

**1. One codebase, three applications.**
Problem: weather and workouts deserved small apps of their own, but three copies of the code would drift apart. Solution: Vrumbi, [Vrumbi Clima](https://github.com/ramosbiro/vrumbi-clima) and [Vrumbi Treino](https://github.com/ramosbiro/vrumbi-treino) are three builds of the same source. Each one has its own entry page; the build swaps a few modules, and Gradle copies only the native classes that the app needs. Consequence: a correction in the forecast or in the workout recorder reaches all of them, and what differs is a thin shell.

**2. The app does not ask whether there is internet; it checks if something answers.**
Problem: with a weak signal, Android reports "connected" and nothing arrives, so the map stayed empty. Solution: there is a single map style. An own protocol reads each tile from the downloaded package first and uses the network only for what is missing. The exception is the distant view, where the package of one region is not enough and the network comes first. The connection counts as good only when a tiny request receives an answer in time, and every request has a deadline. Consequence: an antenna with no data behaves like airplane mode, and not like an endless wait.

**3. The offline route speaks the same language as the online one.**
Problem: two routing engines would mean two navigation codes. Solution: BRouter runs inside the app, and its result is converted to the format of OSRM, with maneuvers, distances and times. The routing blocks are part of the map download, so no second package can be forgotten. Consequence: voice, route drawing, recalculation and notification do not need to know where the route came from.

**4. One ruler for all routes.**
Problem: the servers estimate time in different ways. One is optimistic in side streets, the other is pessimistic on highways, so comparing their times always favored cutting through neighborhoods. Solution: every candidate is measured again by the same rule: a typical speed for each type of road, a cost for each maneuver and a penalty for side streets in the middle of the trip. Consequence: in one measured trip, the choice went from 5.7 km of side streets and 18 maneuvers to none, along main roads.

**5. Only the displayed position is corrected.**
Problem: GPS errs by some meters and the icon appeared inside the blocks. Solution: the icon is moved to the most probable road, using the lines of the map already loaded, the direction of travel, the accuracy of the reading and the road used just before. Route, search and distances keep the original reading. Consequence: the drawing is stable and a wrong guess does not contaminate the calculation.

**6. The search left the interface thread.**
Problem: address files are large, and in a test on the emulator the first voice search took 70 seconds with the screen frozen. Solution: reading, decompression and name matching run in a Web Worker. The native side downloads and stores the files. Consequence: the map keeps moving during the search.

**7. Rules first, language model afterwards.**
Problem: a language model on the phone is flexible but slow and large. Solution: known commands are recognized by rules, at once and in 18 languages. The optional model (Gemma 4, downloaded only if the person asks) receives what the rules did not understand and translates it into a command that they know. Consequence: the assistant works without the model, and with it no phrase needs to go to a server.

## Numbers

| What was counted | Value |
|---|---|
| JavaScript modules of the common source, without translations, data and generated files | 208 files, about 83,700 lines |
| Native code of the phone app (Java and Kotlin) | 60 files, about 13,900 lines |
| Native code of the watch app (Kotlin) | 14 files, about 2,800 lines |
| Languages | 18 (Portuguese and 17 translation files) |
| Countries and territories in the offline catalog | 217, in 431 packages (project record of December 1, 2026) |
| Phrases in the voice test | 408 |

Lines include comments.

## Quality and publication

- **Tests:** scripts check the voice commands, the action catalog, the weather rules and the OBD2 reader. The OBD2 test uses a simulated car, so it needs no adapter.
- **Build:** a GitHub Actions workflow builds the app, checks the fingerprint of the signing certificate and publishes the APK. It refuses to publish if the version numbers do not match.
- **Data:** another workflow rebuilds public layers every week. If a source fails, the previous version stays. A manifest with SHA-256 lets the app download only what changed, without a new APK.
- **Update:** the app checks the SHA-256, the package, the signature and the version before installing. It does not install during navigation, a workout, a recording or a download.

## Privacy and security

- There is no sign-up, no advertising and no usage analytics.
- Favorites, trips, vehicles, workouts, health data and car diagnostics are not sent to the Vrumbi server.
- The server receives what the person chooses to send, such as a road alert or a review, with a random identifier created by the app. Reviews and photos of places are public.
- Online map, search, route and weather services receive the area consulted and the IP address, as in any internet access.
- Android backup, when active on the phone, stores settings and part of the app data in the Google account of the person. The file backup goes to the place chosen by the person.

| Permission | What it is for |
|---|---|
| Location | Route, position and workouts, also with the screen off during use |
| Notifications | Maneuvers, warnings and downloads |
| Microphone and camera | Voice commands and trip recording; optional |
| Contacts and phone | Calling by voice; optional |
| Bluetooth | Heart rate sensors and OBD2 adapter |
| Health Connect and physical activity | Workouts and health; optional |
| Media and files | Music and received media; optional |

## Known limits

- There is no live traffic. Times come from typical speeds.
- The offline route uses a single profile, made for cars. Truck restrictions and the bicycle and walking options depend on the online services.
- The offline engine does not give street names. They are read from the map, and an instruction may appear without the name. Lane guidance comes only with the online route.
- The online route depends on public servers of the OpenStreetMap community.
- Detail varies by country, according to the open data available.
- The language model takes 2.6 GB or more and requires a phone with enough memory.
- The automated tests cover rules, not screens, and are run by hand before publication.

## License and credits

© 2026 Leandro Ramos. All rights reserved. The application is not open source. Third-party components keep their own licenses.

| Component | License |
|---|---|
| Capacitor, Three.js, Alpine.js, jsPDF, html-to-image, mp4-muxer | MIT |
| MapLibre GL JS, PMTiles, pbf, vector-tile | BSD 3-Clause |
| Leaflet | BSD 2-Clause |
| Archivo and Overpass, fonts of the website | [SIL Open Font License 1.1](docs/fontes) |
| SheetJS | Apache 2.0 |
| BRouter | MIT |
| Gemma 4, openWakeWord, Material icons | Apache 2.0 |
| ApexCharts | ApexCharts license |

**Data:** map and roads © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL); online tiles by OpenFreeMap, © OpenMapTiles; places by Overture Maps (CDLA Permissive 2.0, CC0 and Apache 2.0, according to the source); boundaries by geoBoundaries; addresses in Brazil by IBGE (CNEFE, 2022 Census); health units by CNES/DATASUS; São Paulo city layers by GeoSampa (CC BY-SA 4.0); planet image NASA Blue Marble; fuel prices in Brazil by ANP; forecast by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0); radar by RainViewer; warnings by INMET, Cemaden and agencies of other countries; OBD2 code base by OBDex (CC0). The full list, with the sources of each country and the authors of the 3D models, is inside the app, in Settings.
