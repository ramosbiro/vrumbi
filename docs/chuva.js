// A chuva, a neve e o relâmpago do céu do mapa (0.281.0; usuário, na chuva: "fica sempre no mesmo padrão, como se fosse vários
// quadradinhos iguais descendo... deixar ela mais randômica"). Antes era um desenho de 120 px repetido lado a lado, tudo na
// mesma velocidade. Agora cada gota é uma: nasce num ponto sorteado, com distância, velocidade, tamanho e brilho próprios, e
// ao chegar embaixo é sorteada de novo -- nada se repete. O vento muda devagar e a chuva engrossa e afina, como a de verdade.
// Sem DOM: roda no Web Worker (chuva-worker.js) ou na própria página quando o aparelho não tem OffscreenCanvas.
const entre = (a, b) => a + Math.random() * (b - a);
// gotas por 100 mil px² de céu: garoa, chuva e temporal
const DENSIDADE = { chuva: [55, 110, 190], neve: [35, 60, 95] };

export function criarChuva() {
    let W = 0, H = 0, tipo = 'chuva', forca = 1, noite = false, raios = false;
    let gotas = [], t = entre(0, 1000), raio = null, proximoRaio = 0;

    // z = 0 longe … 1 perto: as de longe são muitas, finas, lentas e apagadas; as de perto, poucas, compridas e rápidas
    const nascer = (g, espalhada) => {
        const z = Math.random() ** 1.8;
        g.z = z;
        if (tipo === 'neve') {
            g.r = 0.7 + z * 2.1 + entre(0, 0.4); g.v = entre(22, 40) + z * 46; g.a = entre(0.35, 0.6) + z * 0.35;
            g.fase = entre(0, 6.28); g.giro = entre(0.5, 1.6); g.balanco = entre(5, 16) * (0.5 + z);
        } else {
            g.v = (entre(430, 560) + z * 620) * (0.85 + forca * 0.15); g.c = (entre(6, 11) + z * 20) * (0.8 + forca * 0.2);
            g.l = 0.6 + z * 1.1; g.a = noite ? (entre(0.14, 0.3) + z * 0.36) * 0.8 : entre(0.28, 0.45) + z * 0.4;
            g.cor = !noite && z < 0.45 ? '#4d6075' : '#fff'; // de dia, branco em nuvem clara some: as de longe ficam escuras contra o céu
        }
        g.x = entre(-0.25 * H - 20, W + 0.25 * H + 20);
        g.y = espalhada ? entre(-30, H) : entre(-90, -30);
        return g;
    };
    const ajustar = () => {
        const n = Math.round(Math.min(260, ((W + 0.5 * H) * H * DENSIDADE[tipo][forca]) / 1e5));
        while (gotas.length < n) gotas.push(nascer({}, true));
        gotas.length = n;
    };
    const marcarRaio = () => { proximoRaio = t + entre(3.5, 14); };

    return {
        mudar(o) {
            const outro = (o.tipo && o.tipo !== tipo) || (o.noite !== undefined && o.noite !== noite);
            ({ W = W, H = H, tipo = tipo, forca = forca, noite = noite, raios = raios } = o);
            if (outro) gotas = [];
            if (!raios) raio = null; else if (!proximoRaio) marcarRaio();
            ajustar();
        },
        quadro(ctx, dt) {
            t += dt;
            ctx.clearRect(0, 0, W, H);
            const onda = Math.sin(t * 0.31) + 0.6 * Math.sin(t * 0.83 + 1.7) + 0.35 * Math.sin(t * 1.9 + 0.4);
            if (tipo === 'neve') {
                ctx.fillStyle = '#fff';
                for (const g of gotas) {
                    g.y += g.v * dt; g.x += onda * 7 * dt; g.fase += g.giro * dt;
                    if (g.y > H + 6) nascer(g);
                    ctx.globalAlpha = g.a;
                    ctx.beginPath(); ctx.arc(g.x + Math.sin(g.fase) * g.balanco, g.y, g.r, 0, 6.2832); ctx.fill();
                }
            } else {
                const vento = -0.2 - 0.05 * onda; // inclinação; todas seguem o mesmo vento, as de perto um pouco mais
                const vivas = gotas.length * (0.86 + 0.07 * Math.sin(t * 0.47) + 0.07 * Math.sin(t * 1.13 + 2)); // engrossa e afina
                ctx.lineCap = 'round';
                for (let i = 0; i < gotas.length; i++) {
                    const g = gotas[i], incl = vento * (0.85 + g.z * 0.3);
                    g.y += g.v * dt; g.x += g.v * incl * dt;
                    if (g.y - g.c > H) nascer(g);
                    if (i > vivas) continue;
                    ctx.globalAlpha = g.a; ctx.lineWidth = g.l; ctx.strokeStyle = g.cor;
                    ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - g.c * incl, g.y - g.c); ctx.stroke();
                }
            }
            if (raios) relampago(ctx);
            ctx.globalAlpha = 1;
        },
    };

    // clarão num ponto sorteado, com 1 a 3 piscadas; às vezes se vê o risco do raio
    function relampago(ctx) {
        if (!raio && t >= proximoRaio) {
            const x = entre(0.08, 0.92) * W, pisca = [0]; for (let i = Math.floor(entre(0, 3)); i > 0; i--) pisca.push(pisca[pisca.length - 1] + entre(0.09, 0.24));
            // o risco: passos curtos e tortos descendo, com um ou dois galhos que morrem no caminho
            const risco = [], descer = (px, y, fim, lado) => { const l = [[px, y]]; while (y < fim) { y += entre(H * 0.015, H * 0.05); px += (entre(-1, 1) + lado) * H * 0.03; l.push([px, y]); } risco.push(l); return l; };
            if (Math.random() < 0.55) { const tronco = descer(x, 0, H * entre(0.6, 1), entre(-0.3, 0.3)); for (let i = Math.floor(entre(1, 3)); i > 0; i--) { const [gx, gy] = tronco[Math.floor(entre(0.2, 0.7) * tronco.length)]; descer(gx, gy, gy + H * entre(0.12, 0.3), Math.random() < 0.5 ? -0.9 : 0.9); } }
            raio = { de: t, x, pisca, risco, forca: entre(0.45, 0.9) };
        }
        if (!raio) return;
        const idade = t - raio.de; let brilho = 0;
        for (const p of raio.pisca) if (idade >= p) brilho = Math.max(brilho, Math.exp(-(idade - p) * 11));
        if (idade > raio.pisca[raio.pisca.length - 1] + 0.5) { raio = null; marcarRaio(); return; }
        const gr = ctx.createRadialGradient(raio.x, H * 0.2, 0, raio.x, H * 0.2, Math.max(W, H));
        gr.addColorStop(0, 'rgba(240,244,255,.95)'); gr.addColorStop(0.5, 'rgba(220,228,255,.5)'); gr.addColorStop(1, 'rgba(220,228,255,.15)');
        ctx.globalAlpha = brilho * raio.forca; ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        if (!raio.risco.length || brilho < 0.12) return;
        ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
        raio.risco.forEach((l, i) => {
            ctx.beginPath(); l.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
            for (const [larg, a] of [[6, 0.18], [i ? 0.8 : 1.5, i ? 0.7 : 1]]) { ctx.lineWidth = larg; ctx.globalAlpha = brilho * a; ctx.stroke(); }
        });
    }
}

/** o laço de desenho numa tela (canvas ou OffscreenCanvas): {mudar, parar}. No máximo ~60 quadros por segundo. */
export function rodarChuva(tela) {
    const ctx = tela.getContext('2d'), chuva = criarChuva();
    let ligado = false, pedido = 0, antes = 0, dpr = 1;
    const passo = (agora) => {
        pedido = ligado ? requestAnimationFrame(passo) : 0;
        const dt = (agora - antes) / 1000;
        if (dt < 0.0125) return; // telas de 90 a 165 Hz
        antes = agora;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        chuva.quadro(ctx, Math.min(dt, 0.05));
    };
    return {
        mudar(o) {
            dpr = o.dpr || dpr;
            const w = Math.round(o.W * dpr), h = Math.round(o.H * dpr);
            if (tela.width !== w) tela.width = w;
            if (tela.height !== h) tela.height = h;
            chuva.mudar(o);
            if (!ligado) { ligado = true; antes = 0; if (!pedido) pedido = requestAnimationFrame(passo); }
        },
        parar() { ligado = false; },
    };
}
