# Vrumbi: como é feito

[English](TECHNOLOGY.md) · [Voltar ao README](README.md)

O Vrumbi é um GPS para Android e Wear OS em que o mapa, a busca e as rotas funcionam sem internet. O difícil não é guardar um mapa no celular. É fazer do caminho sem internet o caminho normal: o mesmo estilo, o mesmo formato de rota e as mesmas instruções, inclusive quando o celular mostra sinal e nada chega.

O código é fechado. Este documento descreve a arquitetura e as decisões, com base na versão 0.284.0.

## Tecnologias

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Interface e regras | JavaScript (módulos ES), Vite | Um núcleo para três aplicativos, sem framework de interface na tela de navegação |
| Casca Android | Capacitor 8 | Mantém o núcleo web e permite plugins nativos onde o Android exige |
| Código nativo | Java e Kotlin | Localização em segundo plano, downloads, sensores, widgets, câmera, Conexão Saúde |
| Mapa | MapLibre GL JS | Mapa vetorial com prédios em 3D, desenhado pela GPU |
| Mapa offline | PMTiles, gerado com tilemaker | Um arquivo por região, lido por faixas de bytes, sem servidor de blocos |
| Rota offline | BRouter, dentro do aplicativo | Código aberto, com dados compactos em blocos de 5 por 5 graus |
| Rota online | OSRM e Valhalla | Um responde rápido, o outro aceita preferências de rota |
| 3D e céu | Three.js e WebGL | Modelos da posição, nuvens e chuva em perspectiva |
| Voz | Regras, LiteRT e LiteRT-LM | Os comandos e o modelo de linguagem opcional rodam no aparelho |
| Relógio | Kotlin, Health Services, Wearable Data Layer | Batimentos medidos pelo relógio, estado compartilhado com o celular |
| Servidor | Cloudflare Workers e D1 | Pequeno, sem máquina para manter |

## Arquitetura

```mermaid
flowchart LR
  UI["Interface (WebView)"] --> CORE["Núcleo em JavaScript"]
  CORE --> MAP["MapLibre GL"]
  MAP --> PROTO["Protocolo próprio de blocos"]
  PROTO --> PACK["Pacote offline (PMTiles)"]
  PROTO --> NET["Blocos online"]
  CORE --> ROUTE["Comparação de rotas"]
  ROUTE --> BR["BRouter no aparelho"]
  ROUTE --> SRV["OSRM e Valhalla"]
  CORE --> SEARCH["Busca (Web Worker)"]
  CORE --> NATIVE["Plugins e serviços nativos"]
  NATIVE --> WATCH["App Wear OS"]
  CORE --> API["Servidor do Vrumbi"]
```

O núcleo é uma aplicação web que roda dentro do aplicativo. Ele decide; os plugins nativos executam o que uma página não consegue fazer: manter o GPS com a tela apagada, baixar arquivos grandes, ler sensores, conversar com o relógio e desenhar widgets.

O servidor não está no caminho do mapa, da busca nem da rota. Ele reúne os avisos oficiais, guarda os alertas que os usuários enviam sobre a via e armazena as avaliações de lugares. Sem ele, a navegação continua funcionando.

## Decisões de engenharia

**1. Um código, três aplicativos.**
Problema: o clima e os treinos mereciam aplicativos próprios e pequenos, mas três cópias do código se afastariam com o tempo. Solução: o Vrumbi, o [Vrumbi Clima](https://github.com/ramosbiro/vrumbi-clima) e o [Vrumbi Treino](https://github.com/ramosbiro/vrumbi-treino) são três compilações do mesmo código. Cada um tem a sua página de entrada; a compilação troca alguns módulos, e o Gradle copia só as classes nativas de que o aplicativo precisa. Consequência: uma correção na previsão ou no gravador de treinos chega a todos, e o que muda é uma casca fina.

**2. O aplicativo não pergunta se há internet; confere se algo responde.**
Problema: com sinal fraco, o Android informa "conectado" e nada chega, e o mapa ficava vazio. Solução: existe um único estilo de mapa. Um protocolo próprio lê cada bloco primeiro do pacote baixado e usa a rede só para o que falta. A exceção é a vista de longe, em que o pacote de uma região não basta e a rede vem antes. A conexão só conta como boa quando um pedido minúsculo recebe resposta a tempo, e todo pedido tem prazo. Consequência: uma antena sem dados se comporta como o modo avião, e não como uma espera sem fim.

**3. A rota offline fala a mesma língua da online.**
Problema: dois motores de rota levariam a dois códigos de navegação. Solução: o BRouter roda dentro do aplicativo, e o resultado é convertido para o formato do OSRM, com manobras, distâncias e tempos. Os blocos de rota fazem parte do download do mapa, e assim não há um segundo pacote para esquecer. Consequência: a voz, o desenho da rota, o recálculo e a notificação não precisam saber de onde a rota veio.

**4. Uma régua para todas as rotas.**
Problema: os servidores estimam o tempo de formas diferentes. Um é otimista nas ruas de bairro, o outro é pessimista nas rodovias, e comparar os tempos deles sempre favorecia cortar caminho por dentro dos bairros. Solução: toda candidata é medida de novo pela mesma regra: velocidade típica de cada tipo de via, custo por manobra e penalidade para rua de bairro no meio do trajeto. Consequência: em um trajeto medido, a escolha passou de 5,7 km de ruas de bairro e 18 manobras para nenhum, por vias principais.

**5. Só a posição mostrada é corrigida.**
Problema: o GPS erra alguns metros e o ícone aparecia dentro dos quarteirões. Solução: o ícone vai para a via mais provável, com base nas linhas do mapa já carregado, no sentido do movimento, na precisão da leitura e na via usada logo antes. Rota, busca e distâncias continuam com a leitura original. Consequência: o desenho fica estável, e um palpite errado não contamina o cálculo.

**6. A busca saiu da linha de execução da interface.**
Problema: os arquivos de endereços são grandes e, em um teste no emulador, a primeira busca por voz levou 70 segundos com a tela travada. Solução: a leitura, a descompactação e a comparação dos nomes rodam em um Web Worker. O lado nativo baixa e guarda os arquivos. Consequência: o mapa continua em movimento durante a busca.

**7. Primeiro as regras, depois o modelo de linguagem.**
Problema: um modelo de linguagem no celular é flexível, mas lento e grande. Solução: os comandos conhecidos são reconhecidos por regras, na hora e em 18 idiomas. O modelo opcional (Gemma 4, baixado só se a pessoa pedir) recebe o que as regras não entenderam e traduz para um comando que elas conhecem. Consequência: o assistente funciona sem o modelo e, com ele, nenhuma frase precisa ir para um servidor.

## Números

| O que foi contado | Valor |
|---|---|
| Módulos JavaScript do código comum, sem traduções, dados e arquivos gerados | 208 arquivos, cerca de 83.700 linhas |
| Código nativo do aplicativo do celular (Java e Kotlin) | 60 arquivos, cerca de 13.900 linhas |
| Código nativo do aplicativo do relógio (Kotlin) | 14 arquivos, cerca de 2.800 linhas |
| Idiomas | 18 (português e 17 arquivos de tradução) |
| Países e territórios no catálogo offline | 217, em 431 pacotes (registro do projeto de 1º de dezembro de 2026) |
| Frases no teste de voz | 408 |

As linhas incluem comentários.

## Qualidade e publicação

- **Testes:** scripts conferem os comandos de voz, o catálogo de ações, as regras do clima e o leitor OBD2. O teste do OBD2 usa um carro simulado e dispensa o adaptador.
- **Compilação:** um fluxo do GitHub Actions compila o aplicativo, confere a impressão digital do certificado de assinatura e publica o APK. Ele se recusa a publicar se os números de versão não coincidem.
- **Dados:** outro fluxo refaz camadas públicas toda semana. Se uma fonte falha, fica a versão anterior. Um manifesto com SHA-256 permite ao aplicativo baixar só o que mudou, sem APK novo.
- **Atualização:** o aplicativo confere o SHA-256, o pacote, a assinatura e a versão antes de instalar. Ele não instala durante navegação, treino, gravação ou download.

## Privacidade e segurança

- Não há cadastro, publicidade nem ferramenta de análise de uso.
- Favoritos, viagens, veículos, treinos, dados de saúde e diagnóstico do carro não são enviados ao servidor do Vrumbi.
- O servidor recebe o que a pessoa decide enviar, como um alerta da via ou uma avaliação, com um identificador aleatório criado pelo aplicativo. Avaliações e fotos de lugares são públicas.
- Os serviços online de mapa, busca, rota e clima recebem a região consultada e o endereço IP, como em qualquer acesso à internet.
- O backup do Android, quando ativo no celular, guarda os ajustes e parte dos dados do aplicativo na conta Google da pessoa. O backup em arquivo vai para o lugar que a pessoa escolher.

| Permissão | Para quê |
|---|---|
| Localização | Rota, posição e treinos, inclusive com a tela apagada durante o uso |
| Notificações | Manobras, avisos e downloads |
| Microfone e câmera | Comandos de voz e gravação da viagem; opcional |
| Contatos e telefone | Ligar por voz; opcional |
| Bluetooth | Sensores de batimentos e adaptador OBD2 |
| Conexão Saúde e atividade física | Treinos e saúde; opcional |
| Mídia e arquivos | Músicas e mídias recebidas; opcional |

## Limites conhecidos

- Não há trânsito ao vivo. Os tempos vêm de velocidades típicas.
- A rota offline usa um único perfil, feito para carro. As restrições de caminhão e as opções de bicicleta e a pé dependem dos serviços online.
- O motor offline não informa o nome das ruas. Eles são lidos do mapa, e uma instrução pode aparecer sem o nome. A orientação de faixas vem só com a rota online.
- A rota online depende de servidores públicos da comunidade do OpenStreetMap.
- O nível de detalhe varia por país, conforme os dados abertos disponíveis.
- O modelo de linguagem ocupa 2,6 GB ou mais e exige um celular com memória suficiente.
- Os testes automatizados cobrem regras, não telas, e são executados à mão antes da publicação.

## Licença e créditos

© 2026 Leandro Ramos. Todos os direitos reservados. O aplicativo não é de código aberto. Os componentes de terceiros mantêm as próprias licenças.

| Componente | Licença |
|---|---|
| Capacitor, Three.js, Alpine.js, jsPDF, html-to-image, mp4-muxer | MIT |
| MapLibre GL JS, PMTiles, pbf, vector-tile | BSD de 3 cláusulas |
| Leaflet | BSD de 2 cláusulas |
| Archivo e Overpass, fontes do site | [SIL Open Font License 1.1](docs/fontes) |
| SheetJS | Apache 2.0 |
| BRouter | MIT |
| Gemma 4, openWakeWord, ícones Material | Apache 2.0 |
| ApexCharts | Licença própria do ApexCharts |

**Dados:** mapa e vias © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL); blocos online do OpenFreeMap, © OpenMapTiles; lugares da Overture Maps (CDLA Permissive 2.0, CC0 e Apache 2.0, conforme a fonte); divisas do geoBoundaries; endereços no Brasil do IBGE (CNEFE, Censo 2022); unidades de saúde do CNES/DATASUS; camadas da cidade de São Paulo do GeoSampa (CC BY-SA 4.0); imagem do planeta NASA Blue Marble; preços de combustíveis no Brasil da ANP; previsão do [Open-Meteo](https://open-meteo.com/) (CC BY 4.0); radar do RainViewer; avisos do INMET, do Cemaden e de agências de outros países; base de códigos OBD2 do OBDex (CC0). A lista completa, com as fontes de cada país e os autores dos modelos 3D, está no próprio aplicativo, em Configurações.
