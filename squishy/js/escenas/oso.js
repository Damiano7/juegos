// =====================================================================
// NIVEL 19 · OSO POLAR · "Memotest de hielo"
// El Oso pegajoso escondió a los amigos rescatados debajo de cartas de
// hielo. Tocá dos cartas: si son el mismo amigo, quedan dadas vuelta.
// Primero un tablero de 12 cartas y después uno de 16, donde el Oso
// mezcla dos cartas a la mitad. Un corazón cada 3 o 4 pares.
// Sólo cuenta como error equivocarte con una carta que ya habías visto.
// =====================================================================
const TABLEROS_OSO = [
  { cols: 3, filas: 4, corazonCada: 3 },
  { cols: 4, filas: 4, corazonCada: 4, mezcla: true },
];
const AMIGOS_OSO = ['bao_normal', 'dumpling_normal', 'manteca_normal', 'gatito_normal', 'murcielago_normal', 'gelatina_normal', 'arana_normal', 'caramelo_normal',
  'dona_normal', 'cupcake_normal', 'malvavisco_normal', 'osito_normal', 'galletita_normal', 'pinguino_normal', 'helado_normal', 'foca_normal'];

class EscenaOso extends EscenaNivel {
  constructor() { super('oso'); }

  create() {
    this.montar({ nivelId: 'oso', numero: 19, corazones: 4 });
    this.tablero = 0;
    this.roma.spr.setVisible(false);   // las cartas ocupan toda la pantalla
    this.globo.cont.setPosition(this.W * 0.5, this.H * 0.92);
    this.crearTexturas();
    this.cartas = [];
    this.input.on('gameobjectdown', (_p, obj) => { Sonido.despertar(); if (obj.carta) this.tocarCarta(obj.carta); });
    this.time.delayedCall(400, () => this.globo.decir('¡Encontrá los pares!\nTocá dos cartas', 2600));
    this.time.delayedCall(900, () => this.armarTablero());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('carta_hielo')) return;
    let g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x4f98c0, 1); g.fillRoundedRect(0, 0, 200, 240, 26);
    g.fillStyle(0x9fd8f5, 1); g.fillRoundedRect(8, 8, 184, 224, 22);
    g.fillStyle(0xd8f3ff, 0.8); g.fillTriangle(24, 24, 100, 24, 24, 110); g.fillTriangle(176, 216, 176, 150, 120, 216);
    g.lineStyle(6, 0xffffff, 0.8); g.strokeCircle(100, 120, 34);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineBetween(100, 120, 100 + Math.cos(a) * 50, 120 + Math.sin(a) * 50); }
    g.generateTexture('carta_hielo', 200, 240); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xa33a6a, 1); g.fillRoundedRect(0, 0, 200, 240, 26);
    g.fillStyle(0xfff0f8, 1); g.fillRoundedRect(8, 8, 184, 224, 22);
    g.generateTexture('carta_frente', 200, 240); g.destroy();
  }

  armarTablero() {
    const W = this.W, H = this.H;
    const t = TABLEROS_OSO[this.tablero];
    const n = t.cols * t.filas;
    this.cartas.forEach((c) => c.cont.destroy());
    const amigos = Phaser.Utils.Array.Shuffle([...AMIGOS_OSO]).slice(0, n / 2);
    const mazo = Phaser.Utils.Array.Shuffle([...amigos, ...amigos]);
    // tamaño de las cartas según el espacio
    const arriba = H * 0.27, abajo = H * 0.86;
    const esc = Math.min((W * 0.92) / t.cols / 215, (abajo - arriba) / t.filas / 255);
    const sx = 215 * esc, sy = 255 * esc;
    const x0 = W / 2 - (sx * (t.cols - 1)) / 2, y0 = arriba + (abajo - arriba) / 2 - (sy * (t.filas - 1)) / 2;
    this.lugares = [];
    this.cartas = mazo.map((a, i) => {
      const x = x0 + (i % t.cols) * sx, y = y0 + Math.floor(i / t.cols) * sy;
      this.lugares.push({ x, y });
      const cont = this.add.container(x, y).setDepth(10).setScale(0);
      const frente = this.add.image(0, 0, 'carta_frente').setVisible(false);
      const amigo = this.add.image(0, 85, fotoSquishy(this, a)).setOrigin(...ORIGEN_SQUISHY).setScale(0.32).setVisible(false);
      const dorso = this.add.image(0, 0, 'carta_hielo');
      cont.add([frente, amigo, dorso]);
      dorso.setInteractive({ useHandCursor: true });
      const c = { a, cont, frente, amigo, dorso, i, abierta: false, lista: false, vista: false, esc };
      dorso.carta = c;
      this.tweens.add({ targets: cont, scale: esc, duration: 300, delay: i * 40, ease: 'Back.Out' });
      return c;
    });
    this.abiertas = [];
    this.pares = 0;
    this.mezclo = false;
    this.bloqueo = false;
  }

  dar(c, abrir) {
    // la carta se da vuelta (se achica de costado y crece del otro lado)
    c.abierta = abrir;
    this.tweens.add({ targets: c.cont, scaleX: 0, duration: 110, onComplete: () => {
      c.frente.setVisible(abrir); c.amigo.setVisible(abrir); c.dorso.setVisible(!abrir);
      this.tweens.add({ targets: c.cont, scaleX: c.esc, duration: 110 });
    } });
  }

  tocarCarta(c) {
    if (this.ganado || this.bloqueo || c.abierta || c.lista) return;
    this.globo.ocultar();
    Sonido.tono({ tipo: 'triangle', de: 900, dur: 0.06, vol: 0.12 }); Vibrar.toque();
    this.dar(c, true);
    this.abiertas.push(c);
    if (this.abiertas.length < 2) return;
    const [a, b] = this.abiertas;
    this.abiertas = [];
    if (a.a === b.a) { this.time.delayedCall(260, () => this.par(a, b)); return; }
    // ¿era un error "de memoria"? (ya habías visto la compañera de alguna de las dos)
    const sabia = this.cartas.some((x) => x !== a && x !== b && !x.lista && x.vista && (x.a === a.a || x.a === b.a));
    a.vista = true; b.vista = true;
    this.bloqueo = true;
    this.time.delayedCall(850, () => {
      this.dar(a, false); this.dar(b, false);
      if (sabia) { this.fallo('¡Esa ya la habías visto!'); Sonido.buu(); }
      this.time.delayedCall(260, () => { this.bloqueo = false; });
    });
  }

  par(a, b) {
    a.lista = b.lista = true;
    Sonido.soltar(); Vibrar.soltar();
    for (const c of [a, b]) { brillitos(this, c.cont.x, c.cont.y, 10); this.tweens.add({ targets: c.cont, scale: c.esc * 1.12, duration: 150, yoyo: true }); }
    this.pares++;
    const t = TABLEROS_OSO[this.tablero];
    const total = this.cartas.length / 2;
    if (this.pares % t.corazonCada === 0) {
      const completo = this.llenarCorazon();
      if (completo) { this.time.delayedCall(700, () => this.transformar()); return; }
    }
    if (this.pares >= total) { this.siguienteTablero(); return; }
    // en el tablero grande, el Oso mezcla dos cartas a la mitad
    if (t.mezcla && !this.mezclo && this.pares >= total / 2) this.mezclarDos();
  }

  mezclarDos() {
    this.mezclo = true;
    const tapadas = this.cartas.filter((c) => !c.lista && !c.abierta);
    if (tapadas.length < 2) return;
    const [a, b] = Phaser.Utils.Array.Shuffle(tapadas).slice(0, 2);
    this.bloqueo = true;
    this.globo.decir('¡El Oso cambió\ndos cartas de lugar!', 2200);
    Sonido.risaMalvada();
    const pa = { x: a.cont.x, y: a.cont.y }, pb = { x: b.cont.x, y: b.cont.y };
    a.vista = false; b.vista = false;   // ya no sabés dónde están: no cuenta como error
    for (const c of [a, b]) c.cont.setDepth(30);
    this.tweens.add({ targets: a.cont, x: pb.x, y: pb.y, duration: 900, ease: 'Sine.InOut', delay: 400 });
    this.tweens.add({ targets: b.cont, x: pa.x, y: pa.y, duration: 900, ease: 'Sine.InOut', delay: 400, onComplete: () => { a.cont.setDepth(10); b.cont.setDepth(10); this.bloqueo = false; } });
  }

  siguienteTablero() {
    this.bloqueo = true;
    this.tablero++;
    this.globo.decir('¡Muy bien!\nAhora uno más grande', 1800);
    this.time.delayedCall(1300, () => {
      this.cartas.forEach((c, i) => this.tweens.add({ targets: c.cont, scale: 0, duration: 200, delay: i * 25 }));
      this.time.delayedCall(700, () => this.armarTablero());
    });
  }

  transformar() {
    const W = this.W, H = this.H;
    this.cartas.forEach((c) => this.tweens.add({ targets: c.cont, alpha: 0, duration: 300 }));
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W / 2, H * 0.66, 'oso_chicle', 0.2);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: W / 2, y: H * 0.66, escala: 0.95 });
  }
}
