// =====================================================================
// UI: fondo de noche, botones blanditos, globos de diálogo, brillitos.
// =====================================================================
const FUENTE = 'Fredoka, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';

const COLORES = {
  noche1: '#1a0b3a', noche2: '#3d1a6e', noche3: '#7a2f8f',
  amarillo: '#ffe14d', rosa: '#ff7eb6', violeta: '#8b3fd0', tinta: '#2a0f4f', blanco: '#ffffff',
};

function estiloTexto(tam, color = COLORES.blanco, borde = COLORES.tinta, extra = {}) {
  return Object.assign({
    fontFamily: FUENTE, fontSize: tam + 'px', fontStyle: '700', color,
    stroke: borde, strokeThickness: Math.max(4, Math.round(tam * 0.14)),
    shadow: { offsetX: 0, offsetY: Math.round(tam * 0.06), color: 'rgba(20,0,40,0.45)', blur: 0, fill: true, stroke: true },
    align: 'center',
  }, extra);
}

// ---------- Texturas chiquitas que se usan en todos lados ----------
function crearTexturasBase(escena) {
  const g = escena.make.graphics({ x: 0, y: 0 }, false);
  // chispa (estrella de 4 puntas)
  g.clear(); g.fillStyle(0xffffff, 1);
  g.fillPoints([{ x: 32, y: 0 }, { x: 40, y: 24 }, { x: 64, y: 32 }, { x: 40, y: 40 }, { x: 32, y: 64 }, { x: 24, y: 40 }, { x: 0, y: 32 }, { x: 24, y: 24 }], true);
  g.generateTexture('chispa', 64, 64);
  // punto redondo
  g.clear(); g.fillStyle(0xffffff, 1); g.fillCircle(16, 16, 16); g.generateTexture('punto', 32, 32);
  // corazón
  g.clear(); g.fillStyle(0xffffff, 1);
  g.fillCircle(30, 30, 26); g.fillCircle(70, 30, 26);
  g.fillTriangle(6, 42, 94, 42, 50, 92);
  g.generateTexture('corazon', 100, 100);
  g.destroy();

  // cielo con degradé (se estira a toda la pantalla)
  const cielo = escena.textures.createCanvas('cielo', 4, 512);
  const c = cielo.getContext();
  const grad = c.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, COLORES.noche1); grad.addColorStop(0.6, COLORES.noche2); grad.addColorStop(1, COLORES.noche3);
  c.fillStyle = grad; c.fillRect(0, 0, 4, 512); cielo.refresh();

  // luna con resplandor
  const luna = escena.textures.createCanvas('luna', 360, 360);
  const l = luna.getContext();
  const gl = l.createRadialGradient(180, 180, 60, 180, 180, 180);
  gl.addColorStop(0, 'rgba(255,240,190,0.55)'); gl.addColorStop(1, 'rgba(255,240,190,0)');
  l.fillStyle = gl; l.fillRect(0, 0, 360, 360);
  l.fillStyle = '#fff4c9'; l.beginPath(); l.arc(180, 180, 90, 0, Math.PI * 2); l.fill();
  l.fillStyle = 'rgba(230,210,150,0.7)';
  for (const [x, y, r] of [[150, 160, 18], [210, 205, 13], [200, 140, 9], [160, 215, 8]]) { l.beginPath(); l.arc(x, y, r, 0, Math.PI * 2); l.fill(); }
  luna.refresh();
}

// ---------- Fondo de noche de Halloween ----------
function fondoNoche(escena, { colinas = true, luna = [0.8, 0.4], imagen = null } = {}) {
  const W = escena.scale.width, H = escena.scale.height;
  if (imagen && ponerFondo(escena, imagen)) return;   // hay imagen dibujada: se usa esa
  escena.add.image(0, 0, 'cielo').setOrigin(0).setDisplaySize(W, H);
  // estrellas que titilan
  const rnd = new Phaser.Math.RandomDataGenerator(['roma']);
  for (let i = 0; i < 40; i++) {
    const s = escena.add.image(rnd.between(0, W), rnd.between(0, H * 0.55), 'chispa')
      .setScale(rnd.realInRange(0.12, 0.35)).setAlpha(rnd.realInRange(0.4, 0.9));
    escena.tweens.add({ targets: s, alpha: 0.15, duration: rnd.between(700, 1800), yoyo: true, repeat: -1, delay: rnd.between(0, 1500) });
  }
  const imgLuna = escena.add.image(W * luna[0], H * luna[1], 'luna').setScale(1.1);
  escena.tweens.add({ targets: imgLuna, y: imgLuna.y + 14, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  if (colinas) {
    const g = escena.add.graphics();
    g.fillStyle(0x2b1152, 1); g.fillEllipse(W * 0.15, H * 0.86, W * 1.3, H * 0.34);
    g.fillStyle(0x351766, 1); g.fillEllipse(W * 0.9, H * 0.9, W * 1.2, H * 0.32);
    g.fillStyle(0x1f0b3d, 1); g.fillRect(0, H * 0.93, W, H * 0.07); g.fillEllipse(W / 2, H * 0.93, W * 1.6, H * 0.12);
    // calabacitas en el pasto
    for (const [fx, fy, s] of [[0.08, 0.9, 1], [0.93, 0.95, 0.8], [0.62, 0.97, 0.6]]) calabacita(escena, W * fx, H * fy, s);
  }
}

function calabacita(escena, x, y, s = 1) {
  const g = escena.add.graphics({ x, y });
  g.fillStyle(0xd4520a, 1); g.fillEllipse(0, 0, 90 * s, 66 * s);
  g.fillStyle(0xff8a1e, 1); g.fillEllipse(-14 * s, 0, 46 * s, 64 * s); g.fillEllipse(14 * s, 0, 46 * s, 64 * s);
  g.fillStyle(0x5c8f2a, 1); g.fillRect(-5 * s, -44 * s, 10 * s, 16 * s);
  return g;
}

// ---------- Botón grande y blandito ----------
function boton(escena, x, y, texto, alTocar, { ancho = 520, alto = 150, color = 0xff7eb6, borde = 0x9c2d6b, tam = 72 } = {}) {
  const cont = escena.add.container(x, y);
  const g = escena.add.graphics();
  const dibujar = (hundido) => {
    g.clear();
    g.fillStyle(borde, 1); g.fillRoundedRect(-ancho / 2, -alto / 2 + 12, ancho, alto, alto / 2.4);
    g.fillStyle(color, 1); g.fillRoundedRect(-ancho / 2, -alto / 2 + (hundido ? 10 : 0), ancho, alto - 4, alto / 2.4);
    g.fillStyle(0xffffff, 0.35); g.fillRoundedRect(-ancho / 2 + 30, -alto / 2 + 14 + (hundido ? 10 : 0), ancho - 60, alto * 0.22, alto * 0.11);
  };
  dibujar(false);
  const t = escena.add.text(0, -4, texto, estiloTexto(tam)).setOrigin(0.5);
  cont.add([g, t]);
  cont.setSize(ancho, alto + 12);
  cont.setInteractive({ useHandCursor: true });
  let apretado = false;
  cont.on('pointerdown', () => {
    apretado = true; dibujar(true); t.y = 6;
    escena.tweens.add({ targets: cont, scaleX: 1.06, scaleY: 0.92, duration: 80 });
    Sonido.despertar(); Sonido.boton(); Vibrar.toque();
  });
  const soltar = (vale) => {
    if (!apretado) return;
    apretado = false; dibujar(false); t.y = -4;
    escena.tweens.add({ targets: cont, scaleX: 1, scaleY: 1, duration: 260, ease: 'Back.Out' });
    if (vale) escena.time.delayedCall(90, alTocar);
  };
  cont.on('pointerup', () => soltar(true));
  cont.on('pointerout', () => soltar(false));
  cont.texto = t;
  return cont;
}

// Botón redondo con ícono (dibujado con texto)
function botonIcono(escena, x, y, icono, alTocar, { r = 62, color = 0x5a2d91 } = {}) {
  const cont = escena.add.container(x, y);
  const g = escena.add.graphics();
  g.fillStyle(0x2a0f4f, 1); g.fillCircle(0, 8, r);
  g.fillStyle(color, 1); g.fillCircle(0, 0, r);
  g.fillStyle(0xffffff, 0.25); g.fillEllipse(-r * 0.25, -r * 0.45, r * 0.9, r * 0.4);
  const t = escena.add.text(0, 2, icono, estiloTexto(r * 0.95)).setOrigin(0.5);
  cont.add([g, t]);
  cont.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
  cont.on('pointerdown', () => {
    Sonido.despertar(); Sonido.boton(); Vibrar.toque();
    escena.tweens.add({ targets: cont, scale: 0.85, duration: 70, yoyo: true, onComplete: alTocar });
  });
  cont.icono = t;
  return cont;
}

// Ícono de casita dibujado (para volver al inicio)
function iconoCasa(escena, x, y, alTocar) {
  const b = botonIcono(escena, x, y, '', alTocar);
  const g = escena.add.graphics();
  g.fillStyle(0xffffff, 1);
  g.fillTriangle(-34, -2, 34, -2, 0, -34);
  g.fillRect(-24, -4, 48, 34);
  g.fillStyle(0x5a2d91, 1); g.fillRect(-8, 10, 16, 20);
  b.add(g);
  return b;
}

// Ícono de parlante (con o sin sonido)
function iconoSonido(escena, x, y) {
  const g = escena.add.graphics();
  const dibujar = () => {
    g.clear(); g.fillStyle(0xffffff, 1);
    g.fillRect(-30, -12, 16, 24); g.fillTriangle(-16, -12, -16, 12, 6, -28); g.fillTriangle(-16, 12, 6, 28, 6, -28);
    g.lineStyle(7, 0xffffff, 1);
    if (Sonido.activo) {
      g.beginPath(); g.arc(8, 0, 18, -0.9, 0.9); g.strokePath();
      g.beginPath(); g.arc(8, 0, 32, -0.9, 0.9); g.strokePath();
    } else {
      g.lineStyle(8, 0xff5a7a, 1); g.lineBetween(14, -16, 40, 16); g.lineBetween(40, -16, 14, 16);
    }
  };
  const b = botonIcono(escena, x, y, '', () => { Guardado.cambiarSonido(); dibujar(); if (Sonido.activo) Sonido.boton(); });
  dibujar();
  b.add(g);
  return b;
}

// ---------- Globo de diálogo ----------
class Globo {
  constructor(escena, x, y, ancho = 620, haciaIzq = true) {
    this.escena = escena;
    this.cont = escena.add.container(x, y).setDepth(50).setVisible(false);
    this.g = escena.add.graphics();
    this.t = escena.add.text(0, 0, '', estiloTexto(54, COLORES.tinta, '#ffffff', { strokeThickness: 0, shadow: {}, wordWrap: { width: ancho - 70 } })).setOrigin(0.5);
    this.cont.add([this.g, this.t]);
    this.ancho = ancho; this.haciaIzq = haciaIzq;
  }
  decir(texto, ms = 0) {
    this.t.setText(texto);
    const w = this.ancho, h = Math.max(130, this.t.height + 60);
    this.g.clear();
    this.g.fillStyle(0x2a0f4f, 0.35); this.g.fillRoundedRect(-w / 2 + 6, -h / 2 + 10, w, h, 46);
    this.g.fillStyle(0xffffff, 1); this.g.fillRoundedRect(-w / 2, -h / 2, w, h, 46);
    const cx = this.haciaIzq ? -w / 2 + 90 : w / 2 - 90;
    this.g.fillTriangle(cx - 26, h / 2 - 4, cx + 26, h / 2 - 4, cx - 40 * (this.haciaIzq ? 1 : -1), h / 2 + 54);
    this.cont.setVisible(true).setScale(0.3);
    this.escena.tweens.killTweensOf(this.cont);
    this.escena.tweens.add({ targets: this.cont, scale: 1, duration: 320, ease: 'Back.Out' });
    if (this._oculta) this._oculta.remove();
    if (ms) this._oculta = this.escena.time.delayedCall(ms, () => this.ocultar());
  }
  ocultar() {
    this.escena.tweens.add({ targets: this.cont, scale: 0, duration: 160, onComplete: () => this.cont.setVisible(false) });
  }
}

// ---------- Brillitos ----------
function brillitos(escena, x, y, cantidad = 30, colores = [0xffe14d, 0xff7eb6, 0xffffff, 0x9be7ff, 0xc9a7ff]) {
  const em = escena.add.particles(x, y, 'chispa', {
    speed: { min: 250, max: 900 }, angle: { min: 0, max: 360 }, lifespan: { min: 600, max: 1200 },
    scale: { start: 0.7, end: 0 }, rotate: { start: 0, end: 360 }, gravityY: 600,
    tint: colores, emitting: false,
  }).setDepth(60);
  em.explode(cantidad);
  escena.time.delayedCall(1400, () => em.destroy());
}

// ---------- Fundidos entre pantallas (rectángulo propio, no el de la cámara) ----------
function entrarConFundido(escena, ms = 380) {
  escena._saliendo = false;
  escena.ultimoTam = { w: escena.scale.width, h: escena.scale.height };  // para rearmarla si cambia la pantalla
  const r = escena.add.rectangle(0, 0, escena.scale.width, escena.scale.height, 0x1a0b3a).setOrigin(0).setDepth(1000);
  escena.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() });
}
function irAEscena(escena, destino, datos, ms = 320) {
  if (escena._saliendo) return;
  escena._saliendo = true;
  const r = escena.add.rectangle(0, 0, escena.scale.width, escena.scale.height, 0x1a0b3a).setOrigin(0).setDepth(1000).setAlpha(0);
  r.setInteractive(); // bloquea toques durante el fundido
  escena.tweens.add({ targets: r, alpha: 1, duration: ms, onComplete: () => escena.scene.start(destino, datos) });
}

// Destello blanco (para la transformación)
function destello(escena, ms = 380) {
  const r = escena.add.rectangle(0, 0, escena.scale.width, escena.scale.height, 0xffffff).setOrigin(0).setDepth(900);
  escena.tweens.add({ targets: r, alpha: 0, duration: ms, ease: 'Quad.Out', onComplete: () => r.destroy() });
}

// Sacudón de pantalla que se apaga solo (senos suaves, no ruido)
function sacudirPantalla(escena, ms = 500, fuerza = 18) {
  const cam = escena.cameras.main;
  let t = 0;
  const ev = escena.time.addEvent({
    delay: 16, loop: true, callback: () => {
      t += 16;
      const k = Math.max(0, 1 - t / ms); const s = k * k * fuerza;
      cam.setScroll(Math.sin(t * 0.09) * s, Math.sin(t * 0.13 + 1) * s);
      if (k <= 0) { cam.setScroll(0, 0); ev.remove(); }
    },
  });
}

// ---------- Fondos dibujados (imágenes de Gemini) ----------
// El juego intenta cargar estas imágenes de arte/fondos/<nombre>.jpg.
// Las que estén, se usan; las que falten, se reemplazan por el fondo dibujado por código.
// (No hace falta tocar nada al agregar una imagen: alcanza con ponerla en la carpeta.)
const FONDOS = [
  'titulo', 'mapa_pueblo', 'mapa_bosque', 'mapa_cementerio', 'mapa_castillo',
  'busqueda_pueblo', 'busqueda_bosque', 'busqueda_cementerio', 'busqueda_castillo',
  'nivel_bao', 'nivel_dumpling', 'nivel_manteca', 'nivel_gatito', 'nivel_murcielago', 'nivel_gelatina', 'nivel_arana',
  'nivel_caramelo', 'nivel_calabazon', 'final', 'estante',
  // Temporada 2 (las que todavía no están se dibujan por código)
  'mapa_dulce', 'busqueda_dulce', 'nivel_dona', 'nivel_cupcake', 'nivel_malvavisco', 'nivel_osito', 'nivel_galletita',
  'mapa_polo', 'busqueda_polo', 'nivel_pinguino', 'nivel_helado', 'nivel_foca', 'nivel_nieve', 'nivel_oso',
  'mapa_mar', 'busqueda_mar', 'nivel_pulpo', 'nivel_ballena', 'nivel_estrellamar', 'nivel_ajolote', 'nivel_medusa',
  'mapa_nubes', 'busqueda_nubes', 'nivel_nube', 'nivel_unicornio', 'nivel_estrellita', 'nivel_arcoiris', 'nivel_reina', 'final2',
];

function cargarFondos(escena) {
  for (const n of FONDOS) escena.load.image('fondo_' + n, 'arte/fondos/' + n + '.jpg?v=' + VERSION_JUEGO);
  // si falta alguna, no pasa nada: se usa el fondo dibujado
  escena.load.on('loaderror', (archivo) => { if (archivo.key && archivo.key.startsWith('fondo_')) console.info('Fondo no disponible (se usa el dibujado):', archivo.key); });
}

// Pone la imagen cubriendo toda la pantalla (se recorta arriba si el celular es más largo).
// Devuelve false si esa imagen no está, para usar el fondo dibujado.
function ponerFondo(escena, nombre, { x = 0, y = 0, ancho = escena.scale.width, alto = escena.scale.height, abajo = true } = {}) {
  const clave = 'fondo_' + nombre;
  if (!escena.textures.exists(clave)) return false;
  const img = escena.add.image(x + ancho / 2, abajo ? y + alto : y, clave).setOrigin(0.5, abajo ? 1 : 0);
  img.setScale(Math.max(ancho / img.width, alto / img.height));
  return img;
}

// Dónde cae en la pantalla un punto del fondo de nivel (px, py en píxeles de la imagen de 1080 x 1920),
// con el mismo recorte que hace ponerFondo en pantalla completa
function puntoFondo(escena, px, py) {
  const W = escena.scale.width, H = escena.scale.height;
  const k = Math.max(W / 1080, H / 1920);
  return { x: W / 2 + (px - 540) * k, y: H - (1920 - py) * k, k };
}

// Ícono de engranaje (opciones)
function iconoOpciones(escena, x, y, alTocar) {
  const b = botonIcono(escena, x, y, '', alTocar);
  const g = escena.add.graphics();
  g.fillStyle(0xffffff, 1);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    g.fillCircle(Math.cos(a) * 30, Math.sin(a) * 30, 11);
  }
  g.fillCircle(0, 0, 30);
  g.fillStyle(0x5a2d91, 1); g.fillCircle(0, 0, 12);
  b.add(g);
  return b;
}
