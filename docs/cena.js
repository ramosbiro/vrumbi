// O cenário do site do Vrumbi: um mapa desenhado na hora (nunca repetido), a estrada que passa embaixo do carrinho conforme
// a página rola, a noite com chuva na parada do clima e o celular que troca de tela a cada parada.
import { criarChuva } from './chuva.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mapa = $('#mapa'), cx = mapa.getContext('2d'), carro = $('#carro'), chuvaTela = $('#chuva');
let W = 0, H = 0, dpr = 1, estreito = false, noite = 0;

const acaso = (a, b = 0, c = 0) => {
    let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mistura = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
// cada cor de dia e de noite
const COR = {
    terra: [[228, 233, 225], [26, 30, 40]], rua: [[255, 255, 255], [52, 58, 72]], predio: [[211, 216, 211], [37, 42, 54]],
    parque: [[190, 222, 180], [28, 52, 46]], arvore: [[150, 196, 140], [38, 70, 58]], agua: [[160, 206, 238], [24, 48, 84]],
    borda: [[178, 186, 184], [16, 19, 27]], pista: [[250, 250, 247], [70, 77, 94]], passada: [[158, 170, 190], [86, 96, 118]],
};
const cor = (n) => mistura(COR[n][0], COR[n][1], noite);

// a estrada: curvas largas somadas, sempre entre o texto e o celular (no celular, na beirada esquerda)
const pista = (y) => (estreito
    ? 27 + 7 * Math.sin(y / 260) + 4 * Math.sin(y / 97 + 1)
    : W / 2 + Math.min(46, W * 0.035) * (Math.sin(y / 430) + 0.6 * Math.sin(y / 190 + 1.2)));
const linha = (k) => k * 170 + (acaso(k, 7) - 0.5) * 70;
const desvio = (x, k) => Math.sin(x / 380 + k * 1.7) * 26;
const agua = (y) => W * (0.16 + 0.7 * (0.5 + 0.5 * Math.sin(y / 1500 + 2)));
const alturaCarro = () => H * (estreito ? 0.79 : 0.6);

function quarteirao(k, j, x, larg) {
    const a = linha(k) + 9, b = linha(k + 1) - 9, e = x + 8, d = x + larg - 8, inc = (acaso(k, j, 3) - 0.5) * 34;
    if (acaso(k, j, 4) < 0.16) {
        cx.fillStyle = cor('parque');
        cx.beginPath();
        cx.moveTo(e + inc, a + desvio(e, k)); cx.lineTo(d + inc, a + desvio(d, k)); cx.lineTo(d, b + desvio(d, k + 1)); cx.lineTo(e, b + desvio(e, k + 1));
        cx.fill();
        cx.fillStyle = cor('arvore');
        for (let i = 0; i < 9; i++) {
            cx.beginPath();
            cx.arc(e + 14 + acaso(k, j, 20 + i) * (larg - 44), a + 34 + acaso(k, j, 40 + i) * Math.max(10, b - a - 66), 5 + acaso(k, j, 60 + i) * 7, 0, 7);
            cx.fill();
        }
    } else {
        cx.fillStyle = cor('predio');
        for (let i = 0; i < 5; i++) {
            const w = 18 + acaso(k, j, 10 + i) * 34, h = 16 + acaso(k, j, 15 + i) * 30;
            cx.fillRect(e + 12 + acaso(k, j, 80 + i) * Math.max(1, larg - 40 - w), a + 32 + acaso(k, j, 90 + i) * Math.max(1, b - a - 62 - h), w, h);
        }
    }
    cx.strokeStyle = cor('rua');
    cx.lineWidth = 9 + (acaso(k, j, 5) > 0.75 ? 8 : 0);
    cx.beginPath();
    cx.moveTo(x + inc, linha(k) + desvio(x, k)); cx.lineTo(x, linha(k + 1) + desvio(x, k + 1));
    cx.stroke();
}

function tracar(f, de, ate, passo) {
    cx.beginPath();
    for (let y = de; y < ate + passo; y += passo) cx.lineTo(f(Math.min(y, ate)), Math.min(y, ate));
    cx.stroke();
}

function desenhar() {
    const topo = scrollY, fim = topo + H;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = cor('terra');
    cx.fillRect(0, 0, W, H);
    cx.translate(0, -topo);
    for (let k = Math.floor(topo / 170) - 2; k < Math.ceil(fim / 170) + 2; k++) {
        for (let x = -60 - acaso(k, 1) * 120, j = 0; x < W + 60; j++) {
            const larg = 110 + acaso(k, j, 2) * 190;
            quarteirao(k, j, x, larg);
            x += larg;
        }
        cx.strokeStyle = cor('rua');
        cx.lineWidth = 11 + (acaso(k, 8) > 0.6 ? 9 : 0);
        cx.beginPath();
        for (let px = -20; px <= W + 40; px += 40) cx.lineTo(px, linha(k) + desvio(px, k));
        cx.stroke();
    }
    cx.lineJoin = cx.lineCap = 'round';
    if (!estreito) { cx.strokeStyle = cor('agua'); cx.lineWidth = 46; tracar(agua, topo - 60, fim + 60, 24); }
    const aqui = topo + alturaCarro(), L = estreito ? 1 : 1.9;
    cx.strokeStyle = cor('borda'); cx.lineWidth = 24 * L; tracar(pista, topo - 40, fim + 40, 16);
    cx.strokeStyle = cor('pista'); cx.lineWidth = 19 * L; tracar(pista, topo - 40, fim + 40, 16);
    cx.strokeStyle = cor('passada'); cx.lineWidth = 8 * L; tracar(pista, topo - 40, aqui, 16);
    cx.strokeStyle = '#2a63f0'; cx.lineWidth = 9 * L; tracar(pista, aqui, fim + 40, 16);
}

// a chuva gota a gota: o mesmo desenho que o aplicativo usa no céu do mapa
const chuva = criarChuva();
let cChuva = null, antes = 0, chovendo = false;
function laco(agora) {
    if (!chovendo) return;
    requestAnimationFrame(laco);
    const dt = Math.min((agora - antes) / 1000, 0.05);
    if (dt < 0.0125) return;
    antes = agora;
    const e = Math.min(dpr, 1.5);
    cChuva.setTransform(e, 0, 0, e, 0, 0);
    chuva.quadro(cChuva, dt);
}
function chover(liga) {
    if (liga === chovendo || calmo) return;
    chovendo = liga;
    if (!liga) return;
    cChuva ??= chuvaTela.getContext('2d');
    const e = Math.min(dpr, 1.5);
    chuvaTela.width = W * e;
    chuvaTela.height = H * e;
    chuva.mudar({ W, H, tipo: 'chuva', forca: 2, noite: true, raios: true });
    antes = performance.now();
    requestAnimationFrame(laco);
}

const imagens = $$('.palco .telas img'), paradas = $$('.parada'), aparelho = $('.palco .aparelho'), textos = $$('.parada .painel');
let atual = -1, pedido = 0;
function quadro() {
    pedido = 0;
    let n = 0;
    noite = 0;
    paradas.forEach((p, i) => {
        const r = p.getBoundingClientRect(), centro = estreito ? r.top + H * 0.3 : r.top + r.height * 0.5;
        if (centro < H * (estreito ? 1.07 : 0.95)) n = i;
        if (p.dataset.noite !== undefined) noite = Math.max(0, Math.min(1, 1.45 - Math.abs(centro - H * (estreito ? 0.85 : 0.5)) / (H * 0.62)));
    });
    chuvaTela.style.opacity = noite;
    chover(noite > 0.03);
    const sem = scrollY > H * 0.35;
    document.documentElement.classList.toggle('sem', sem);
    $('.sinal span').textContent = sem ? T('Sem sinal. Segue funcionando', 'No signal. Still working') : T('Com internet', 'Online');
    if (n !== atual) {
        atual = n;
        imagens.forEach((im, i) => { im.className = i < n ? 'foi' : i === n ? 'agora' : ''; });
    }
    // no celular, o texto some numa linha logo abaixo do aparelho fixo
    const corte = estreito ? aparelho.getBoundingClientRect().bottom + 14 : 0;
    textos.forEach((t) => {
        const falta = estreito ? corte - t.getBoundingClientRect().top : 0;
        t.style.clipPath = falta > 0 ? `inset(${Math.min(falta, t.offsetHeight)}px 0 0 round 26px)` : '';
    });
    desenhar();
    const y = scrollY + alturaCarro(), giro = Math.atan2(pista(y + 40) - pista(y - 40), 80);
    carro.style.transform = `translate(${pista(y) - carro.offsetWidth / 2}px, ${alturaCarro() - carro.offsetHeight * 0.8}px) rotate(${(-giro * 26).toFixed(1)}deg)`;
    carro.style.opacity = $('.mais').getBoundingClientRect().top < alturaCarro() + 20 ? 0 : 1;
    if (aparelho && !estreito && !calmo) {
        const r = paradas[n].getBoundingClientRect(), v = Math.max(-1, Math.min(1, (r.top + r.height / 2 - H / 2) / H));
        aparelho.style.transform = `rotateY(${(-7 + v * 10).toFixed(1)}deg) rotateX(${(v * -5).toFixed(1)}deg)`;
    }
}
const pedir = () => { pedido ||= requestAnimationFrame(quadro); };
function medir() {
    W = innerWidth;
    H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    estreito = W <= 820;
    mapa.width = W * dpr;
    mapa.height = H * dpr;
    chovendo = false;
    if (estreito && aparelho) aparelho.style.transform = '';
    pedir();
}

// idioma: português ou inglês, lembrado neste navegador
let lg = new URLSearchParams(location.search).get('lang') || localStorage.getItem('idioma') || (navigator.language.startsWith('pt') ? 'pt' : 'en');
let dizer = (t) => t, lingua = lg === 'pt' ? 'pt' : 'en'; // o texto no idioma escolhido, a partir do inglês
const T = (pt, en) => (lg === 'pt' ? pt : dizer(en));
const idioma = $('.idioma');
function traduzir() {
    document.documentElement.lang = lg === 'pt' ? 'pt-BR' : 'en';
    $$('[data-en]').forEach((e) => { e.dataset.pt ??= e.innerHTML; e.innerHTML = lg === 'pt' ? e.dataset.pt : e.dataset.en; });
    document.title = T('Vrumbi: GPS que funciona sem internet', 'Vrumbi: GPS that works without internet');
    idioma.innerHTML = lg === 'pt' ? '<span class="longo">English</span><span class="curto" aria-hidden="true">EN</span>' : '<span class="longo">Português</span><span class="curto" aria-hidden="true">PT</span>';
    idioma.setAttribute('aria-label', lg === 'pt' ? 'English' : 'Português');
}
idioma.addEventListener('click', () => { lg = lg === 'pt' ? 'en' : 'pt'; localStorage.setItem('idioma', lg); traduzir(); pedir(); });
traduzir();
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', medir);
medir();
// os outros idiomas, com as bandeiras, e o movimento; sem eles o botão acima continua valendo
import('/idiomas/vida.js?v=2').then((m) => m.page(idioma, new URL('textos.js?v=2', document.baseURI).href, (k, diz) => { lingua = k; lg = k === 'pt' ? 'pt' : 'en'; dizer = diz; traduzir(); pedir(); }, { cards: '.parada .painel, .tira figure, .grade > div, .gift', leads: '.mais > h2, .chegada h2', texts: 'h2, h3, p:not(:has(a, button))' })).catch(() => {});
