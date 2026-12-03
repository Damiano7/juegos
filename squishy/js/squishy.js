// =====================================================================
// SQUISHY BLANDITO: el corazón del juego.
// Cada squishy es un "cuerpo blando": un anillo de puntos con resortes.
// Cuando el dedo aprieta, los puntos cercanos se hunden y todo el cuerpo
// se aplasta; al soltar, rebota y tiembla como gelatina.
// Se dibuja en un canvas propio (con degradés y carita) que Phaser muestra.
// =====================================================================

// ---------- Formas (cómo es el squishy en reposo) ----------
// Devuelven el radio para un ángulo (0 = derecha, -PI/2 = arriba).
function superelipse(a, b, n) {
  return (ang) => {
    const c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang));
    return Math.pow(Math.pow(c / a, n) + Math.pow(s / b, n), -1 / n);
  };
}
const FORMAS = {
  // Bao: cúpula redonda arriba, base chata abajo
  bao: (ang) => (Math.sin(ang) < 0 ? superelipse(205, 175, 2.2) : superelipse(205, 95, 4))(ang),
  // Cubito de manteca
  cubo: superelipse(170, 150, 5),
  // Calabaza: ancha, con un hundimiento donde nace el cabito
  calabaza: (ang) => {
    const base = superelipse(235, 185, 2.4)(ang);
    const d = ang + Math.PI / 2;
    return base * (1 - 0.09 * Math.exp(-(d * d) / 0.05));
  },
  // Dumpling: redondo, con el borde de arriba ondulado (el repulgue)
  dumpling: (ang) => {
    const arriba = Math.sin(ang) < 0;
    const r = (arriba ? superelipse(200, 190, 2) : superelipse(200, 85, 3.5))(ang);
    return arriba ? r * (1 + 0.035 * Math.cos(ang * 14) * Math.min(1, -Math.sin(ang) * 1.5)) : r;
  },
  circulo: () => 180,
  // Fantasmita: cúpula arriba y borde de abajo ondulado
  fantasma: (ang) => Math.sin(ang) < 0 ? superelipse(150, 190, 2)(ang) : superelipse(150, 115, 3)(ang) * (1 + 0.09 * Math.cos(ang * 7)),
  // Gatito: redondito (las orejas se dibujan aparte)
  gatito: superelipse(190, 165, 2.3),
  // Bolita chica (murciélago y arañita)
  bolita: superelipse(150, 140, 2.1),
  // Gelatina: molde con canaletas
  gelatina: (ang) => superelipse(185, 170, 3.2)(ang) * (1 + 0.035 * Math.cos(ang * 10)),
};

// ---------- Apariencias (forma Halloween y forma normal) ----------
// colores: base, claro (brillo), oscuro (borde del degradé), linea (contorno)
const APARIENCIAS = {
  bao_halloween: {
    forma: 'bao', base: '#b8b1d8', claro: '#f1eeff', oscuro: '#7a70a8', linea: '#4a3d78',
    alpha: 0.93, cara: 'malo', extras: ['baba'],
  },
  bao_normal: {
    forma: 'bao', base: '#fbf5ea', claro: '#ffffff', oscuro: '#e6d7bd', linea: '#b49e7c',
    alpha: 1, cara: 'dormido', extras: ['pliegues'],
  },
  calabazon: {
    forma: 'calabaza', base: '#ff8a1e', claro: '#ffc56e', oscuro: '#d4520a', linea: '#7a2e05',
    alpha: 1, cara: 'calabazon', extras: ['gajos', 'cabito', 'sombrero'],
  },
  dumpling_halloween: {
    forma: 'dumpling', base: '#6f8fa6', claro: '#b9d3e3', oscuro: '#3f5a70', linea: '#24384a',
    alpha: 1, cara: 'malo', extras: [],
  },
  dumpling_normal: {
    forma: 'dumpling', base: '#7fd3ee', claro: '#dcf7ff', oscuro: '#3fa6cc', linea: '#1d6f8f',
    alpha: 1, cara: 'feliz', extras: ['pliegues'],
  },
  manteca_halloween: {
    forma: 'cubo', base: '#b9c75a', claro: '#eef5b0', oscuro: '#7d8a2c', linea: '#4a4214',
    alpha: 1, cara: 'malo', extras: ['charco', 'baba'],
  },
  misterio: {
    forma: 'circulo', base: '#3d2470', claro: '#6b4aa8', oscuro: '#22113f', linea: '#150829',
    alpha: 0.9, cara: 'misterio', extras: [],
  },
  gatito_halloween: {
    forma: 'gatito', base: '#6a5a8a', claro: '#a99cc8', oscuro: '#3c2f5c', linea: '#22173a',
    alpha: 1, cara: 'malo', extras: ['capa', 'orejas', 'tricolor', 'bigotes'], tri: ['#4f6f86', '#5c7a52'],
  },
  gatito_normal: {
    forma: 'gatito', base: '#ff9fc8', claro: '#ffe0ef', oscuro: '#e46a9e', linea: '#a33a6a',
    alpha: 1, cara: 'feliz', extras: ['orejas', 'tricolor', 'bigotes'], tri: ['#8fdcf5', '#a6ec8f'],
  },
  murcielago_halloween: {
    forma: 'bolita', base: '#5b3a8a', claro: '#9b7ad0', oscuro: '#331d57', linea: '#1c0d33',
    alpha: 1, cara: 'malo', extras: ['alas', 'orejas'],
  },
  murcielago_normal: {
    forma: 'bolita', base: '#c9a7ff', claro: '#f1e6ff', oscuro: '#9b7ad0', linea: '#5b3a8a',
    alpha: 1, cara: 'dormido', extras: ['alas', 'orejas'],
  },
  gelatina_halloween: {
    forma: 'gelatina', base: '#7fc97a', claro: '#d4f5c4', oscuro: '#3f8a45', linea: '#1f4a24',
    alpha: 0.9, cara: 'malo', extras: ['puntadas'],
  },
  gelatina_normal: {
    forma: 'gelatina', base: '#ff5a7a', claro: '#ffc2cf', oscuro: '#d12a50', linea: '#8a1530',
    alpha: 0.88, cara: 'feliz', extras: [],
  },
  arana_halloween: {
    forma: 'bolita', base: '#3a2a4a', claro: '#76628c', oscuro: '#1c1226', linea: '#0e0816',
    alpha: 1, cara: 'malo', extras: ['patas'],
  },
  arana_normal: {
    forma: 'bolita', base: '#ffa6cf', claro: '#ffe3f0', oscuro: '#e06a9e', linea: '#a33a6a',
    alpha: 1, cara: 'feliz', extras: ['patas', 'monito'],
  },
  caramelo_halloween: {
    forma: 'fantasma', base: '#d9d2f0', claro: '#ffffff', oscuro: '#9a8fc4', linea: '#5a4a8a',
    alpha: 0.88, cara: 'malo', extras: ['envoltorio', 'rayas'], rayas: 'rgba(140,60,200,0.32)', papel: '#8b3fd0',
  },
  caramelo_normal: {
    forma: 'fantasma', base: '#ffb3d1', claro: '#fff0f6', oscuro: '#ff7eb6', linea: '#a33a6a',
    alpha: 0.96, cara: 'feliz', extras: ['envoltorio', 'rayas'], rayas: 'rgba(255,255,255,0.6)', papel: '#7fd3ee',
  },
  calabazon_bueno: {
    forma: 'calabaza', base: '#ffa040', claro: '#ffdca6', oscuro: '#e0701c', linea: '#8a3a08',
    alpha: 1, cara: 'feliz', extras: ['gajos', 'cabito'],
  },
  manteca_normal: {
    forma: 'cubo', base: '#ffe37a', claro: '#fff8d2', oscuro: '#f2c440', linea: '#b88a12',
    alpha: 1, cara: 'feliz', extras: ['rulito'],
  },
};

const N_PUNTOS = 44;
const TAM_W = 640, TAM_H = 600;          // tamaño del canvas de cada squishy
const PISO_X = TAM_W / 2, PISO_Y = 540;  // dónde "apoya" (abajo al centro)

let contadorSquishy = 0;

class Squishy {
  // escena: la escena de Phaser · x,y: dónde apoya (abajo al centro) · apariencia: clave de APARIENCIAS
  constructor(escena, x, y, apariencia, escala = 1) {
    this.escena = escena;
    this.clave = 'squishy_' + (++contadorSquishy);
    this.tex = escena.textures.createCanvas(this.clave, TAM_W, TAM_H);
    this.ctx = this.tex.getContext();
    this.img = escena.add.image(x, y, this.clave).setOrigin(PISO_X / TAM_W, PISO_Y / TAM_H).setScale(escala);
    this.d = new Float32Array(N_PUNTOS);   // cuánto se hundió cada punto (px)
    this.v = new Float32Array(N_PUNTOS);   // velocidad de cada punto
    this.sx = 1; this.sy = 1; this.vsx = 0; this.vsy = 0; // aplastado general
    this.apriete = 0;        // 0 = suelto, 1 = apretado a fondo
    this.dedo = null;        // punto donde apoya el dedo (coordenadas del canvas)
    this.t = Math.random() * 10;
    this.cambiarApariencia(apariencia);
    this.mientrasApreto = false;
    this.habilitado = true;
    this.alApretar = null;   // (apriete) => {} al empezar a apretar
    this.alSoltar = null;    // (aprieteMaximo) => {} al soltar

    // Toques
    this.img.setInteractive({ pixelPerfect: false, useHandCursor: true, hitArea: new Phaser.Geom.Ellipse(PISO_X, PISO_Y - this.altoReposo / 2, this.anchoReposo * 2.3, this.altoReposo * 1.25), hitAreaCallback: Phaser.Geom.Ellipse.Contains });
    this.img.on('pointerdown', (p) => this.empezar(p));
    this._mover = (p) => { if (this.mientrasApreto && p.id === this.idDedo) this.dedo = this.aLocal(p); };
    this._fin = (p) => { if (this.mientrasApreto && p.id === this.idDedo) this.terminar(); };
    escena.input.on('pointermove', this._mover);
    escena.input.on('pointerup', this._fin);
    escena.input.on('pointerupoutside', this._fin);
    this._update = (_t, dt) => this.paso(Math.min(dt, 40) / 1000, Math.min(dt, 250) / 1000);
    escena.events.on('update', this._update);
    escena.events.once('shutdown', () => this.destruir());
  }

  cambiarApariencia(nombre) {
    this.forzarDibujo = true;
    this.ap = APARIENCIAS[nombre];
    this.nombreApariencia = nombre;
    const forma = FORMAS[this.ap.forma];
    // Puntos de reposo alrededor del centro; después se corre todo para que apoye en y = 0
    const pts = [];
    for (let i = 0; i < N_PUNTOS; i++) {
      const ang = -Math.PI / 2 + (i / N_PUNTOS) * Math.PI * 2;
      const r = forma(ang);
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r });
    }
    const abajo = Math.max(...pts.map((p) => p.y));
    this.reposo = pts.map((p) => ({ x: p.x, y: p.y - abajo }));
    this.centro = { x: 0, y: -abajo };
    this.anchoReposo = Math.max(...pts.map((p) => p.x));
    this.altoReposo = abajo - Math.min(...pts.map((p) => p.y));
  }

  aLocal(p) {
    const s = this.img.scaleX;
    return { x: (p.x - this.img.x) / s, y: (p.y - this.img.y) / s };
  }

  empezar(p) {
    if (!this.habilitado || this.mientrasApreto) return;
    this.mientrasApreto = true;
    this.idDedo = p.id;
    this.dedo = this.aLocal(p);
    this.aprieteMax = 0;
    this.tInicio = performance.now();
    this.aprieteInicial = this.apriete;
    // Pequeño golpe inicial: se hunde un poquito ya
    for (let i = 0; i < N_PUNTOS; i++) this.v[i] -= 120 * this.pesoDedo(i);
    if (this.alApretar) this.alApretar();
  }

  terminar() {
    // el apriete final se mide con el reloj real (por si el celular va lento)
    this.apriete = Math.min(1, this.aprieteInicial + (performance.now() - this.tInicio) / 550);
    this.aprieteMax = Math.max(this.aprieteMax, this.apriete);
    this.mientrasApreto = false;
    // Al soltar, rebota hacia arriba (el resorte hace el resto)
    this.vsy += 2.2 * this.apriete;
    this.vsx -= 1.6 * this.apriete;
    const max = this.aprieteMax;
    this.dedo = null;
    // cada squishy tiene su vocecita al soltarlo
    const quien = this.nombreApariencia.split('_')[0];
    Sonido.voz(quien, this.nombreApariencia.endsWith('halloween') || quien === 'calabazon' && this.nombreApariencia === 'calabazon');
    if (this.alSoltar) this.alSoltar(max);
  }

  // Empujoncito desde código (por ejemplo, cuando se ríe o aparece)
  sacudir(fuerza = 1) {
    this.vsy -= 2.5 * fuerza; this.vsx += 2 * fuerza;
    for (let i = 0; i < N_PUNTOS; i++) this.v[i] += (Math.random() - 0.5) * 300 * fuerza;
  }

  pesoDedo(i) {
    if (!this.dedo) return 0;
    const r = this.reposo[i];
    const dx = r.x - this.dedo.x, dy = r.y - this.dedo.y;
    return Math.exp(-(dx * dx + dy * dy) / (2 * 110 * 110));
  }

  // Física en pasos chiquitos y fijos: así no se descontrola aunque el celular vaya lento
  paso(dt, dtReal) {
    if (this.destruido) return;  // por si lo borraron en medio de este mismo cuadro
    this.t += dt;
    // El apriete crece mientras se mantiene el dedo (con el reloj real), y baja rápido al soltar
    if (this.mientrasApreto) this.apriete = Math.min(1, this.aprieteInicial + (performance.now() - this.tInicio) / 550);
    if (this.mientrasApreto) this.aprieteMax = Math.max(this.aprieteMax, this.apriete);
    this._acum = (this._acum || 0) + dt;
    const H = 1 / 240;
    let n = 0;
    while (this._acum >= H && n < 24) { this.subpaso(H); this._acum -= H; n++; }
    if (n === 24) this._acum = 0;
    let energia = Math.abs(this.vsx) + Math.abs(this.vsy) + this.apriete;
    for (let i = 0; i < N_PUNTOS; i += 4) energia += Math.abs(this.v[i]) * 0.01;
    this._cuadro = (this._cuadro || 0) + 1;
    if (energia > 0.05 || this._cuadro % 3 === 0 || this.forzarDibujo) { this.forzarDibujo = false; this.dibujar(); }
  }

  subpaso(dt) {
    if (!this.mientrasApreto) this.apriete = Math.max(0, this.apriete - dt / 0.12);

    // Resortes de los puntos (cada uno tira a su lugar y a sus vecinos)
    const K = 260, C = 7, KV = 700, KD = 450;
    const prof = 70; // cuánto se hunde como máximo bajo el dedo
    for (let i = 0; i < N_PUNTOS; i++) {
      const a = this.d[(i + N_PUNTOS - 1) % N_PUNTOS], b = this.d[(i + 1) % N_PUNTOS];
      let f = -K * this.d[i] - C * this.v[i] + KV * (a + b - 2 * this.d[i]);
      if (this.mientrasApreto) f += KD * (-prof * this.apriete * this.pesoDedo(i) - this.d[i]);
      this.v[i] += f * dt;
    }
    for (let i = 0; i < N_PUNTOS; i++) this.d[i] = Math.max(-120, Math.min(80, this.d[i] + this.v[i] * dt));

    // Aplastado general: apretado = más bajo y más ancho; suelto = respira despacito
    const respira = Math.sin(this.t * 2.2) * 0.018;
    const objY = 1 - 0.24 * this.apriete + respira;
    const objX = 1 + 0.17 * this.apriete - respira * 0.6;
    const KS = 170, CS = 6.5;
    this.vsy += (KS * (objY - this.sy) - CS * this.vsy) * dt;
    this.vsx += (KS * (objX - this.sx) - CS * this.vsx) * dt;
    this.sy = Math.max(0.5, Math.min(1.5, this.sy + this.vsy * dt));
    this.sx = Math.max(0.6, Math.min(1.6, this.sx + this.vsx * dt));
  }

  // Posición actual de cada punto (coordenadas del canvas)
  puntos() {
    const c = this.centro, out = [];
    for (let i = 0; i < N_PUNTOS; i++) {
      const r = this.reposo[i];
      const dx = r.x - c.x, dy = r.y - c.y, len = Math.hypot(dx, dy) || 1;
      const k = 1 + this.d[i] / len;
      out.push({ x: PISO_X + (c.x + dx * k) * this.sx, y: PISO_Y + (c.y + dy * k) * this.sy });
    }
    return out;
  }

  camino(ctx, P) {
    const n = P.length;
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const m0 = mid(P[n - 1], P[0]);
    ctx.beginPath();
    ctx.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) {
      const m = mid(P[i], P[(i + 1) % n]);
      ctx.quadraticCurveTo(P[i].x, P[i].y, m.x, m.y);
    }
    ctx.closePath();
  }

  dibujar() {
    const ctx = this.ctx, ap = this.ap;
    ctx.clearRect(0, 0, TAM_W, TAM_H);
    const P = this.puntos();
    const cx = PISO_X + this.centro.x * this.sx, cy = PISO_Y + this.centro.y * this.sy;
    const A = this.anchoReposo * this.sx, B = (this.altoReposo / 2) * this.sy;

    // Sombra en el piso
    ctx.fillStyle = 'rgba(20,6,40,0.28)';
    ctx.beginPath(); ctx.ellipse(PISO_X, PISO_Y + 6, A * 0.95, 18, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.extras.includes('charco')) this.dibujarCharco(ctx, A);
    if (ap.extras.includes('capa')) this.dibujarCapa(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('alas')) this.dibujarAlas(ctx, cx, cy, A, B);
    if (ap.extras.includes('patas')) this.dibujarPatas(ctx, cx, cy, A, B);
    if (ap.extras.includes('orejas')) this.dibujarOrejas(ctx, P, cx, cy);
    if (ap.extras.includes('envoltorio')) this.dibujarEnvoltorio(ctx, cx, cy, A, B);

    // Cuerpo con degradé (luz arriba a la izquierda)
    ctx.save();
    ctx.globalAlpha = ap.alpha;
    const g = ctx.createRadialGradient(cx - A * 0.35, cy - B * 0.55, 10, cx, cy, Math.max(A, B) * 1.25);
    g.addColorStop(0, ap.claro); g.addColorStop(0.5, ap.base); g.addColorStop(1, ap.oscuro);
    this.camino(ctx, P);
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();

    // Detalles dentro del cuerpo (recortados a su forma)
    ctx.save();
    this.camino(ctx, P); ctx.clip();
    if (ap.extras.includes('gajos')) this.dibujarGajos(ctx, cx, cy, A, B);
    if (ap.extras.includes('pliegues')) this.dibujarPliegues(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('tricolor')) this.dibujarTricolor(ctx, cx, cy, A, B);
    if (ap.extras.includes('puntadas')) this.dibujarPuntadas(ctx, cx, cy, A, B);
    if (ap.extras.includes('rayas')) this.dibujarRayas(ctx, cx, cy, A, B);
    ctx.restore();

    // Contorno
    this.camino(ctx, P);
    ctx.lineWidth = 7; ctx.strokeStyle = ap.linea; ctx.lineJoin = 'round'; ctx.stroke();

    // Brillo
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - A * 0.45, cy - B * 0.5, A * 0.13, B * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - A * 0.28, cy - B * 0.68, A * 0.04, B * 0.035, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.extras.includes('baba')) this.dibujarBaba(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('monito')) this.dibujarMonito(ctx, P);
    if (ap.extras.includes('cabito')) this.dibujarCabito(ctx, P);
    if (ap.extras.includes('sombrero')) this.dibujarSombrero(ctx, P);
    if (ap.extras.includes('rulito')) this.dibujarRulito(ctx, P);

    this.dibujarCara(ctx, cx, cy + B * 0.12, A, B);
    if (ap.extras.includes('bigotes')) this.dibujarBigotes(ctx, cx, cy + B * 0.12, A);
    this.tex.refresh();
  }

  // ---------- Caritas ----------
  dibujarCara(ctx, cx, cy, A, B) {
    const ap = this.ap;
    const apretado = this.apriete > 0.35;
    const esc = Math.min(A, B * 1.6) / 200;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(esc * (this.sx / ((this.sx + this.sy) / 2)), esc * (this.sy / ((this.sx + this.sy) / 2)));
    const ojoX = 62, ojoY = -10;
    const tinta = '#2b1838';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Cachetes
    const cachete = ap.cara === 'malo' ? 'rgba(170,60,200,0.35)' : 'rgba(255,120,140,0.45)';
    ctx.fillStyle = cachete;
    ctx.beginPath(); ctx.ellipse(-ojoX - 28, ojoY + 38, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ojoX + 28, ojoY + 38, 24, 14, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.cara === 'misterio') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 170px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, -10);
      ctx.restore();
      return;
    }
    if (apretado) {
      // Ojitos > <
      ctx.strokeStyle = ap.cara === 'malo' || ap.cara === 'calabazon' ? '#c8102e' : tinta;
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-ojoX - 18, ojoY - 14); ctx.lineTo(-ojoX + 12, ojoY); ctx.lineTo(-ojoX - 18, ojoY + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ojoX + 18, ojoY - 14); ctx.lineTo(ojoX - 12, ojoY); ctx.lineTo(ojoX + 18, ojoY + 14); ctx.stroke();
      // Boca ondulada
      ctx.strokeStyle = tinta; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-26, 40);
      for (let k = 1; k <= 4; k++) ctx.quadraticCurveTo(-26 + k * 13 - 6.5, 40 + (k % 2 ? -9 : 9), -26 + k * 13, 40);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (ap.cara === 'malo' || ap.cara === 'calabazon') {
      const brilla = 0.6 + 0.4 * Math.sin(this.t * 5);
      // Ojos rojos que brillan
      for (const lado of [-1, 1]) {
        ctx.save();
        ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 25 * brilla;
        ctx.fillStyle = ap.cara === 'calabazon' ? '#ffe14d' : '#ff2d3d';
        ctx.beginPath();
        // ojo con la parte de arriba cortada en diagonal (enojado)
        ctx.moveTo(lado * ojoX - 24, ojoY - 6 + (lado < 0 ? -12 : 4));
        ctx.lineTo(lado * ojoX + 24, ojoY - 6 + (lado < 0 ? 4 : -12));
        ctx.quadraticCurveTo(lado * ojoX + 26, ojoY + 30, lado * ojoX, ojoY + 30);
        ctx.quadraticCurveTo(lado * ojoX - 26, ojoY + 30, lado * ojoX - 24, ojoY - 6 + (lado < 0 ? -12 : 4));
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(lado * ojoX - 7, ojoY + 8, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Cejas enojadas
      ctx.strokeStyle = tinta; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-ojoX - 30, ojoY - 34); ctx.lineTo(-ojoX + 26, ojoY - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ojoX + 30, ojoY - 34); ctx.lineTo(ojoX - 26, ojoY - 18); ctx.stroke();
      if (ap.cara === 'calabazon') {
        // Sonrisa de calabaza tallada, con dientes en zigzag
        ctx.fillStyle = '#3a1202';
        ctx.beginPath(); ctx.moveTo(-70, 40); ctx.quadraticCurveTo(0, 105, 70, 40); ctx.quadraticCurveTo(0, 70, -70, 40); ctx.fill();
        ctx.fillStyle = '#ffe14d';
        for (const x of [-30, 10]) { ctx.beginPath(); ctx.moveTo(x, 52); ctx.lineTo(x + 18, 52); ctx.lineTo(x + 9, 68); ctx.fill(); }
      } else {
        // Sonrisita pícara con un colmillito
        ctx.strokeStyle = tinta; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-32, 42); ctx.quadraticCurveTo(0, 62, 32, 36); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = tinta; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(12, 50); ctx.lineTo(22, 47); ctx.lineTo(18, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (ap.cara === 'dormido') {
      // Ojitos cerrados felices ^ ^ y boquita
      ctx.strokeStyle = tinta; ctx.lineWidth = 8;
      for (const lado of [-1, 1]) {
        ctx.beginPath(); ctx.arc(lado * ojoX, ojoY + 10, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-14, 36); ctx.quadraticCurveTo(-7, 46, 0, 38); ctx.quadraticCurveTo(7, 46, 14, 36); ctx.stroke();
    } else {
      // Feliz: ojos grandes brillantes y sonrisa abierta
      for (const lado of [-1, 1]) {
        ctx.fillStyle = tinta;
        ctx.beginPath(); ctx.ellipse(lado * ojoX, ojoY + 6, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(lado * ojoX - 6, ojoY - 2, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(lado * ojoX + 6, ojoY + 14, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7a2238';
      ctx.beginPath(); ctx.moveTo(-22, 36); ctx.quadraticCurveTo(0, 70, 22, 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7d96';
      ctx.beginPath(); ctx.ellipse(0, 52, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Detalles ----------
  dibujarPliegues(ctx, P, cx, cy, A, B) {
    // Los pliegues del bao: líneas suaves que salen del nudito de arriba
    const top = P[0];
    ctx.strokeStyle = 'rgba(180,150,110,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y + 14);
      ctx.quadraticCurveTo(top.x + k * A * 0.12, top.y + B * 0.25, top.x + k * A * 0.2, top.y + B * 0.42);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(200,170,130,0.6)';
    ctx.beginPath(); ctx.arc(top.x, top.y + 16, 9, 0, Math.PI * 2); ctx.fill();
  }

  dibujarGajos(ctx, cx, cy, A, B) {
    ctx.strokeStyle = 'rgba(160,55,0,0.45)'; ctx.lineWidth = 7;
    for (const k of [-0.62, -0.25, 0.25, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(cx + k * A * 0.25, cy - B * 0.95);
      ctx.quadraticCurveTo(cx + k * A * 1.15, cy, cx + k * A * 0.3, cy + B * 0.98);
      ctx.stroke();
    }
  }

  dibujarBaba(ctx, P, cx, cy, A, B) {
    // Baba violeta de Calabazón: un manchón arriba que chorrea
    const top = P[0];
    const t = this.t;
    ctx.fillStyle = '#8b3fd0';
    ctx.strokeStyle = '#4f1a82'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(top.x + 10, top.y + 22, A * 0.3, 26, 0.05, Math.PI, Math.PI * 2);
    const gotas = [[-0.22, 40], [-0.05, 70 + Math.sin(t * 2) * 10], [0.12, 50], [0.26, 34 + Math.sin(t * 1.5 + 1) * 8]];
    let x0 = top.x + 10 - A * 0.3;
    ctx.lineTo(x0, top.y + 22);
    for (const [fx, largo] of gotas) {
      const gx = top.x + 10 + fx * A;
      ctx.lineTo(gx - 12, top.y + 22);
      ctx.quadraticCurveTo(gx - 12, top.y + 22 + largo, gx, top.y + 22 + largo + 8);
      ctx.quadraticCurveTo(gx + 12, top.y + 22 + largo, gx + 12, top.y + 22);
    }
    ctx.lineTo(top.x + 10 + A * 0.3, top.y + 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(top.x - A * 0.1, top.y + 6, 14, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- Detalles de los squishies del Bosque y el Cementerio ----------
  dibujarOrejas(ctx, P, cx, cy) {
    const ap = this.ap;
    for (const i of [4, N_PUNTOS - 4]) {
      const a = P[(i - 3 + N_PUNTOS) % N_PUNTOS], b = P[(i + 3) % N_PUNTOS], m = P[i];
      const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy) || 1;
      const punta = { x: m.x + (dx / d) * 85, y: m.y + (dy / d) * 85 };
      ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(punta.x, punta.y); ctx.lineTo(b.x, b.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ap.extras.includes('tricolor') ? '#ffc2dc' : ap.claro;
      ctx.beginPath(); ctx.moveTo(m.x + (a.x - m.x) * 0.5, m.y + (a.y - m.y) * 0.5); ctx.lineTo(m.x + (dx / d) * 55, m.y + (dy / d) * 55);
      ctx.lineTo(m.x + (b.x - m.x) * 0.5, m.y + (b.y - m.y) * 0.5); ctx.closePath(); ctx.fill();
    }
  }

  dibujarCapa(ctx, P, cx, cy, A, B) {
    // capa de vampiro roja, con cuello alto
    ctx.fillStyle = '#b3123a'; ctx.strokeStyle = '#5c0a1f'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - A * 0.75, cy - B * 0.55); ctx.lineTo(cx - A * 1.05, cy - B * 1.05);
    ctx.lineTo(cx - A * 0.35, cy - B * 0.75); ctx.lineTo(cx + A * 0.35, cy - B * 0.75);
    ctx.lineTo(cx + A * 1.05, cy - B * 1.05); ctx.lineTo(cx + A * 0.75, cy - B * 0.55);
    ctx.quadraticCurveTo(cx + A * 1.35, cy + B * 0.6, cx + A * 1.15, PISO_Y - 4);
    ctx.lineTo(cx - A * 1.15, PISO_Y - 4);
    ctx.quadraticCurveTo(cx - A * 1.35, cy + B * 0.6, cx - A * 0.75, cy - B * 0.55);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  dibujarAlas(ctx, cx, cy, A, B) {
    const aleteo = Math.sin(this.t * 9) * 0.25;
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + lado * A * 0.6, cy - B * 0.1);
      ctx.rotate(lado * aleteo);
      ctx.scale(lado, 1);
      ctx.fillStyle = this.ap.oscuro; ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -40); ctx.quadraticCurveTo(110, -150, 230, -90);
      ctx.quadraticCurveTo(210, -40, 225, 10); ctx.quadraticCurveTo(180, -5, 160, 40);
      ctx.quadraticCurveTo(120, 10, 90, 55); ctx.quadraticCurveTo(60, 20, 20, 50);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(225, -85); ctx.moveTo(10, -30); ctx.lineTo(160, 35); ctx.moveTo(10, -30); ctx.lineTo(90, 50); ctx.stroke();
      ctx.restore();
    }
  }

  dibujarPatas(ctx, cx, cy, A, B) {
    ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const lado of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const mueve = Math.sin(this.t * 7 + k * 1.3 + (lado > 0 ? 1 : 0)) * 8;
        const ang = -0.75 + k * 0.5;                      // las patas se abren en abanico
        const x0 = cx + lado * A * 0.55, y0 = cy - B * 0.15 + k * B * 0.18;
        const rx = x0 + lado * Math.cos(ang) * 105, ry = y0 + Math.sin(ang) * 105 - 55 + mueve;   // rodilla
        const px = rx + lado * Math.cos(ang + 0.8) * 95, py = ry + Math.sin(ang + 0.8) * 95 + 35;  // punta
        ctx.beginPath();
        ctx.moveTo(x0, y0); ctx.lineTo(rx, ry); ctx.lineTo(px, Math.min(py, PISO_Y - 6));
        ctx.stroke();
      }
    }
  }

  dibujarTricolor(ctx, cx, cy, A, B) {
    // manchas de color, como el squishy de Roma (rosa, celeste y verde)
    const [c1, c2] = this.ap.tri;
    ctx.fillStyle = c1; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.ellipse(cx - A * 0.85, cy - B * 0.2, A * 0.55, B * 0.95, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.ellipse(cx + A * 0.55, cy + B * 0.95, A * 0.75, B * 0.45, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  dibujarPuntadas(ctx, cx, cy, A, B) {
    // costura de zombi cruzada
    ctx.strokeStyle = '#1f4a24'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const x0 = cx + A * 0.15, y0 = cy - B * 0.85, x1 = cx + A * 0.75, y1 = cy - B * 0.25;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    for (let k = 1; k < 5; k++) {
      const x = x0 + (x1 - x0) * k / 5, y = y0 + (y1 - y0) * k / 5;
      ctx.beginPath(); ctx.moveTo(x - 16, y + 14); ctx.lineTo(x + 16, y - 14); ctx.stroke();
    }
  }

  dibujarMonito(ctx, P) {
    const top = P[0];
    ctx.save(); ctx.translate(top.x + 40, top.y + 30); ctx.rotate(0.25);
    ctx.fillStyle = '#ff4f9a'; ctx.strokeStyle = '#a3175a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -34); ctx.lineTo(-60, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, -34); ctx.lineTo(60, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  dibujarBigotes(ctx, cx, cy, A) {
    ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const esc = A / 200;
    for (const lado of [-1, 1]) for (const k of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + lado * 70 * esc, cy + 30 * esc + k * 12);
      ctx.lineTo(cx + lado * 150 * esc, cy + 22 * esc + k * 22);
      ctx.stroke();
    }
  }

  // Papelito de caramelo retorcido a los costados
  dibujarEnvoltorio(ctx, cx, cy, A, B) {
    const mov = Math.sin(this.t * 4) * 0.15;
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + lado * A * 0.92, cy - B * 0.05);
      ctx.rotate(lado * mov);
      ctx.fillStyle = this.ap.papel; ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -25); ctx.lineTo(lado * 95, -75); ctx.quadraticCurveTo(lado * 80, 0, lado * 95, 75); ctx.lineTo(0, 25);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lado * 20, -20); ctx.lineTo(lado * 75, -50); ctx.moveTo(lado * 20, 20); ctx.lineTo(lado * 75, 50); ctx.stroke();
      ctx.restore();
    }
  }

  // Rayitas diagonales de caramelo (dentro del cuerpo)
  dibujarRayas(ctx, cx, cy, A, B) {
    ctx.strokeStyle = this.ap.rayas; ctx.lineWidth = 26;
    for (let k = -4; k <= 4; k++) {
      ctx.beginPath(); ctx.moveTo(cx + k * 70 - B, cy - B * 1.3); ctx.lineTo(cx + k * 70 + B, cy + B * 1.3); ctx.stroke();
    }
  }

  dibujarCharco(ctx, A) {
    // charquito derretido alrededor de la base, con gotitas
    const ap = this.ap;
    ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(PISO_X, PISO_Y - 2, A * 1.35, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(PISO_X - A * 0.8, PISO_Y - 8, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  dibujarCabito(ctx, P) {
    const top = P[0];
    ctx.fillStyle = '#5c8f2a'; ctx.strokeStyle = '#2f4f12'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(top.x - 16, top.y + 14); ctx.lineTo(top.x - 10, top.y - 40);
    ctx.quadraticCurveTo(top.x + 10, top.y - 58, top.x + 26, top.y - 46);
    ctx.lineTo(top.x + 16, top.y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  dibujarSombrero(ctx, P) {
    // Sombrero de bruja, un poco torcido y que se mueve con el cuerpo
    const top = P[0];
    const inc = (this.sx - this.sy) * 0.6 + Math.sin(this.t * 1.7) * 0.05;
    ctx.save();
    ctx.translate(top.x - 6, top.y + 4);
    ctx.rotate(-0.18 + inc);
    ctx.fillStyle = '#5a2d91'; ctx.strokeStyle = '#2a0f4f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-90, -6); ctx.quadraticCurveTo(-40, -120, 10, -190);
    ctx.quadraticCurveTo(40, -230, 95, -200);
    ctx.quadraticCurveTo(50, -190, 40, -120); ctx.quadraticCurveTo(60, -50, 90, -6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8ad8';
    ctx.beginPath(); ctx.moveTo(-84, -14); ctx.lineTo(86, -14); ctx.lineTo(80, -44); ctx.lineTo(-74, -44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#a07800'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.rect(-18, -46, 34, 34); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  dibujarRulito(ctx, P) {
    const top = P[0];
    ctx.fillStyle = '#fff3b0'; ctx.strokeStyle = '#d6a91c'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(top.x - 40, top.y + 10);
    ctx.quadraticCurveTo(top.x - 30, top.y - 40, top.x + 10, top.y - 34);
    ctx.quadraticCurveTo(top.x + 40, top.y - 26, top.x + 22, top.y - 6);
    ctx.quadraticCurveTo(top.x + 6, top.y + 6, top.x - 2, top.y - 12);
    ctx.quadraticCurveTo(top.x + 30, top.y + 16, top.x + 40, top.y + 10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  destruir() {
    if (this.destruido) return;
    this.destruido = true;
    this.escena.input.off('pointermove', this._mover);
    this.escena.input.off('pointerup', this._fin);
    this.escena.input.off('pointerupoutside', this._fin);
    this.escena.events.off('update', this._update);
    this.img.destroy();
    this.escena.textures.remove(this.clave);
  }
}

// Origen (punto de apoyo) de las imágenes de squishy, para que la foto y el squishy vivo coincidan
const ORIGEN_SQUISHY = [PISO_X / TAM_W, PISO_Y / TAM_H];

// Foto fija de un squishy (para el mapa y el estante: no gasta batería)
function fotoSquishy(escena, apariencia) {
  const clave = 'foto_' + apariencia;
  if (escena.textures.exists(clave)) return clave;
  const s = new Squishy(escena, -3000, -3000, apariencia, 1);
  s.dibujar();
  const c = document.createElement('canvas');
  c.width = TAM_W; c.height = TAM_H;
  c.getContext('2d').drawImage(s.tex.getSourceImage(), 0, 0);
  escena.textures.addCanvas(clave, c);
  s.destruir();
  return clave;
}
