<div align="center">

<img src="imagens/banner.png" width="100%" alt="Vrumbi: GPS que funciona sem internet" />

[![versão](https://img.shields.io/github/v/release/ramosbiro/mapafull-versoes?label=versão&color=FF5B1F)](https://github.com/ramosbiro/mapafull-versoes/releases/latest) ![Android](https://img.shields.io/badge/Android-Wear%20OS-3DDC84?logo=android&logoColor=white) ![idiomas](https://img.shields.io/badge/idiomas-18-4FB3F2)

### [⬇️ Baixar para Android](https://github.com/ramosbiro/mapafull-versoes/releases/latest)
**[Site](https://ramosbiro.github.io/vrumbi/)** · [English](./README.en.md) · [Todas as versões](https://github.com/ramosbiro/mapafull-versoes/releases) · [Enviar sugestão](https://github.com/ramosbiro/vrumbi/issues/new)

</div>

**Vrumbi é um GPS que funciona sem internet em 217 países e territórios.** Mapa, busca e rotas ficam no próprio aparelho: sem sinal, ele continua calculando o caminho.

<div align="center">

<img src="docs/img/mapa.webp" width="19%" alt="Mapa 3D" /> <img src="docs/img/rota.webp" width="19%" alt="Opções de rota" /> <img src="docs/img/nav.webp" width="19%" alt="Navegação 3D" /> <img src="docs/img/paises.webp" width="19%" alt="Mapas offline por país" /> <img src="docs/img/chuva.webp" width="19%" alt="Chuva no céu do mapa" />

<img src="docs/img/camadas.webp" width="19%" alt="Camadas do mapa" /> <img src="docs/img/caminhao.webp" width="19%" alt="Modo caminhão" /> <img src="docs/img/obd.webp" width="19%" alt="Carro conectado (OBD2)" /> <img src="docs/img/clima.webp" width="19%" alt="Clima hora a hora" /> <img src="docs/img/treino.webp" width="19%" alt="Treinos e saúde" />

</div>

## O que ele faz

| | |
|---|---|
| 🗺️ **Mapas offline** | Um download por país, já com rotas, endereços e lugares |
| 🧭 **Navegação 3D** | Voz, orientação de faixas, radares e limites de velocidade |
| 🚚 **Modo caminhão** | Restrições de altura, peso e eixos por país |
| 🌦️ **Clima** | Média de 6 modelos, radar de chuva e avisos oficiais |
| 🏃 **Treinos** | App para relógio Wear OS e integração com o Health Connect |
| 🚗 **Carro conectado** | Diagnóstico por adaptador OBD2 Bluetooth |
| 🎙️ **Assistente de voz** | Comandos por voz, com modelo de IA no próprio aparelho |
| 🌍 **18 idiomas** | Inclusive árabe, da direita para a esquerda |

## Como instalar
Baixe o APK da [última versão](https://github.com/ramosbiro/mapafull-versoes/releases/latest), abra e permita a instalação. O app avisa quando há versão nova e se atualiza.

## Tecnologia
JavaScript e Capacitor com código nativo em Java e Kotlin (Android e Wear OS), MapLibre GL, PMTiles, rotas com BRouter, OSRM e Valhalla, e um servidor em Cloudflare Workers e D1.

O caminho sem internet é o normal: cada pedaço do mapa vem primeiro do pacote baixado, e a rota calculada no aparelho sai no mesmo formato da online. O servidor não participa do mapa, da busca nem da rota. O mesmo código gera três aplicativos: este, o [Vrumbi Clima](https://github.com/ramosbiro/vrumbi-clima) e o [Vrumbi Treino](https://github.com/ramosbiro/vrumbi-treino).

Arquitetura, decisões, números e limites: **[TECNOLOGIA.md](TECNOLOGIA.md)**

Mapas © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Apoie
Este projeto é feito por uma pessoa só, nas horas livres, e é gratuito, sem anúncios e sem cadastro. Se ele foi útil para você, o seu apoio, de qualquer valor, ajuda a dar continuidade ao trabalho. **[Apoiar por Pix](https://ramosbiro.github.io/apoio/?lang=pt)**

---
<div align="center">

Feito por [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. Todos os direitos reservados. O código do aplicativo não fica aqui.

</div>
