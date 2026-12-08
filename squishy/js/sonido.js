// =====================================================================
// SONIDO Y VIBRACIÓN: todo se fabrica con el navegador, sin archivos.
// =====================================================================
const Sonido = {
  ctx: null,
  activo: true,

  // Los celulares sólo dejan sonar después del primer toque
  despertar() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  tono({ tipo = 'sine', de = 440, a = de, dur = 0.15, vol = 0.3, retraso = 0, filtro = null }) {
    if (!this.activo || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + retraso;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(a, 1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let nodo = o;
    if (filtro) {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filtro;
      o.connect(f); nodo = f;
    }
    nodo.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  },

  ruido({ dur = 0.12, vol = 0.2, filtro = 900, retraso = 0 }) {
    if (!this.activo || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + retraso;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filtro;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t);
  },

  // ---- Sonidos del juego ----
  apretar() { this.ruido({ dur: 0.18, vol: 0.25, filtro: 700 }); this.tono({ de: 260, a: 150, dur: 0.18, vol: 0.18, filtro: 900 }); },
  soltar() { this.tono({ de: 180, a: 520, dur: 0.16, vol: 0.22 }); this.tono({ tipo: 'triangle', de: 600, a: 300, dur: 0.1, vol: 0.08, retraso: 0.05 }); },
  plop() { this.tono({ de: 420, a: 110, dur: 0.12, vol: 0.3, filtro: 1400 }); },
  boton() { this.tono({ tipo: 'triangle', de: 660, a: 880, dur: 0.08, vol: 0.2 }); },
  buu() {
    // risita fantasmal de un squishy embrujado
    for (let k = 0; k < 3; k++) this.tono({ tipo: 'triangle', de: 330 - k * 30, a: 200 - k * 20, dur: 0.22, vol: 0.14, retraso: k * 0.17, filtro: 1200 });
  },
  risaMalvada() {
    for (let k = 0; k < 4; k++) this.tono({ tipo: 'square', de: 200 - k * 15, a: 150 - k * 15, dur: 0.14, vol: 0.07, retraso: k * 0.16, filtro: 900 });
  },
  corazon() { this.tono({ de: 880, a: 1320, dur: 0.12, vol: 0.18 }); },
  magia() {
    // brillitos que suben: la transformación
    const notas = [523, 659, 784, 1047, 1319, 1568];
    notas.forEach((n, i) => this.tono({ de: n, a: n * 1.01, dur: 0.3, vol: 0.14, retraso: i * 0.08 }));
    this.tono({ tipo: 'triangle', de: 262, a: 523, dur: 0.6, vol: 0.12, retraso: 0.1 });
  },
  // Voz de cada squishy al soltarlo (los embrujados hablan más grave)
  voz(quien, malo = false) {
    const v = VOCES[quien] || VOCES.otro;
    const b = v.base * (malo ? 0.7 : 1);
    this.tono({ tipo: v.tipo, de: b, a: b * v.sube, dur: 0.11, vol: v.vol });
    this.tono({ tipo: v.tipo, de: b * v.sube, a: b * v.baja, dur: 0.14, vol: v.vol * 0.9, retraso: 0.09 });
  },
  festejo() {
    [784, 988, 1175, 1568].forEach((n, i) => this.tono({ tipo: 'triangle', de: n, dur: 0.18, vol: 0.16, retraso: 0.5 + i * 0.1 }));
  },
};

// Cómo suena cada squishy: tipo de onda, nota base, y cómo sube y baja ("miau", "boing"...)
const VOCES = {
  bao: { tipo: 'sine', base: 520, sube: 1.25, baja: 0.9, vol: 0.16 },
  dumpling: { tipo: 'triangle', base: 640, sube: 1.5, baja: 1.1, vol: 0.16 },
  manteca: { tipo: 'sine', base: 430, sube: 1.15, baja: 0.75, vol: 0.18 },
  gatito: { tipo: 'triangle', base: 820, sube: 1.45, baja: 0.85, vol: 0.15 },
  murcielago: { tipo: 'square', base: 1300, sube: 1.3, baja: 1.6, vol: 0.05 },
  gelatina: { tipo: 'sine', base: 300, sube: 1.6, baja: 0.8, vol: 0.2 },
  arana: { tipo: 'triangle', base: 740, sube: 0.8, baja: 1.3, vol: 0.15 },
  caramelo: { tipo: 'sine', base: 1000, sube: 1.3, baja: 1.6, vol: 0.13 },
  calabazon: { tipo: 'square', base: 190, sube: 1.3, baja: 0.8, vol: 0.06 },
  dona: { tipo: 'triangle', base: 560, sube: 1.35, baja: 1.05, vol: 0.15 },
  cupcake: { tipo: 'sine', base: 880, sube: 1.25, baja: 1.4, vol: 0.14 },
  malvavisco: { tipo: 'sine', base: 470, sube: 1.1, baja: 0.85, vol: 0.18 },
  osito: { tipo: 'triangle', base: 680, sube: 1.5, baja: 0.9, vol: 0.15 },
  galletita: { tipo: 'triangle', base: 760, sube: 1.2, baja: 1.35, vol: 0.14 },
  pinguino: { tipo: 'triangle', base: 720, sube: 1.3, baja: 1.15, vol: 0.15 },
  helado: { tipo: 'sine', base: 940, sube: 1.2, baja: 1.45, vol: 0.14 },
  foca: { tipo: 'square', base: 380, sube: 1.5, baja: 1.2, vol: 0.05 },
  nieve: { tipo: 'sine', base: 560, sube: 1.15, baja: 0.95, vol: 0.17 },
  oso: { tipo: 'triangle', base: 300, sube: 1.3, baja: 0.85, vol: 0.18 },
  pulpo: { tipo: 'sine', base: 400, sube: 1.4, baja: 0.9, vol: 0.18 },
  ballena: { tipo: 'sine', base: 220, sube: 1.5, baja: 1.1, vol: 0.22 },
  estrellamar: { tipo: 'triangle', base: 1040, sube: 1.2, baja: 1.4, vol: 0.13 },
  ajolote: { tipo: 'triangle', base: 660, sube: 1.35, baja: 1.0, vol: 0.15 },
  medusa: { tipo: 'sine', base: 820, sube: 0.8, baja: 1.25, vol: 0.15 },
  nube: { tipo: 'sine', base: 620, sube: 1.15, baja: 1.05, vol: 0.17 },
  unicornio: { tipo: 'triangle', base: 980, sube: 1.3, baja: 1.6, vol: 0.13 },
  estrellita: { tipo: 'triangle', base: 1180, sube: 1.25, baja: 1.5, vol: 0.12 },
  arcoiris: { tipo: 'sine', base: 700, sube: 1.5, baja: 1.25, vol: 0.15 },
  reina: { tipo: 'square', base: 420, sube: 1.4, baja: 1.1, vol: 0.05 },
  otro: { tipo: 'sine', base: 600, sube: 1.3, baja: 1, vol: 0.15 },
};

// Vibración (en Android funciona; en iPhone el navegador la ignora)
const Vibrar = {
  activo: true,
  v(patron) { if (this.activo && navigator.vibrate) { try { navigator.vibrate(patron); } catch (e) { /* nada */ } } },
  // Duraciones de 35 ms o más: más cortas casi no se sienten en muchos celulares
  toque() { this.v(35); },
  apretar() { this.v(50); },
  soltar() { this.v([40, 40, 40]); },
  transformar() { this.v([90, 60, 90, 60, 250]); },
};

// =====================================================================
// MÚSICA: una melodía cortita y suave que se repite, distinta en cada zona.
// Se fabrica sola (sin archivos). Se apaga con el botón de sonido.
// =====================================================================
const Musica = {
  zona: null, timer: null, paso: 0, activo: true,
  // notas en semitonos desde la nota base · tiempo de cada nota en ms
  TEMAS: {
    titulo: { base: 261.6, ms: 280, tipo: 'triangle', notas: [0, 3, 7, 6, 5, 3, 0, -2, 0, 3, 7, 10, 12, 10, 7, 3] },
    pueblo: { base: 261.6, ms: 300, tipo: 'triangle', notas: [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7] },
    bosque: { base: 220.0, ms: 340, tipo: 'sine', notas: [0, 3, 7, 10, 7, 3, 5, 3, 0, 3, 7, 12, 10, 7, 5, 3] },
    cementerio: { base: 293.7, ms: 360, tipo: 'sine', notas: [0, 7, 12, 7, 3, 7, 10, 7, 0, 7, 12, 15, 14, 12, 10, 7] },
    castillo: { base: 196.0, ms: 260, tipo: 'square', notas: [0, 3, 6, 3, 0, 3, 7, 6, 0, 3, 6, 10, 9, 6, 3, 1] },
    dulce: { base: 329.6, ms: 240, tipo: 'triangle', notas: [0, 4, 7, 12, 7, 4, 9, 7, 5, 9, 12, 9, 7, 4, 2, 4] },
    polo: { base: 392.0, ms: 320, tipo: 'sine', notas: [0, 7, 12, 14, 12, 7, 9, 7, 4, 7, 11, 12, 11, 7, 4, 2] },
    mar: { base: 246.9, ms: 340, tipo: 'sine', notas: [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 9, 11, 9, 7, 4, 2] },
    nubes: { base: 349.2, ms: 300, tipo: 'triangle', notas: [0, 5, 9, 12, 14, 12, 9, 5, 7, 11, 14, 16, 14, 11, 7, 4] },
  },
  tocar(zona) {
    if (!this.TEMAS[zona]) zona = 'pueblo';
    if (this.zona === zona) return;
    this.parar();
    this.zona = zona; this.paso = 0;
    this.siguiente();
  },
  parar() { clearTimeout(this.timer); this.zona = null; },
  siguiente() {
    const t = this.TEMAS[this.zona];
    if (!t) return;
    const c = Sonido.ctx;
    if (Sonido.activo && this.activo && c && c.state === 'running' && !document.hidden) {
      const n = t.notas[this.paso % t.notas.length];
      const f = t.base * Math.pow(2, n / 12);
      Sonido.tono({ tipo: t.tipo, de: f, a: f * 0.998, dur: t.ms / 1000 * 1.6, vol: t.tipo === 'square' ? 0.018 : 0.04, filtro: 1800 });
      if (this.paso % 8 === 0) Sonido.tono({ tipo: 'sine', de: t.base / 2, a: t.base / 2, dur: t.ms / 1000 * 3.5, vol: 0.05 });
    }
    this.paso++;
    this.timer = setTimeout(() => this.siguiente(), t.ms);
  },
};
