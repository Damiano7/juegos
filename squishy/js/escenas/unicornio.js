// =====================================================================
// NIVEL 26 · UNICORNIO · "Colores del arcoíris"
// El Unicornio pegajoso mezcló todos los colores. Caen caramelos desde
// arriba: arrastrá cada uno al balde de su mismo color antes de que llegue
// al piso. Si lo ponés en el balde equivocado, vuelve a subir.
// 5 caramelos por corazón, 4 corazones; cada vez caen más y más rápido.
// =====================================================================
const COLORES_UNICORNIO = [
  { nombre: 'rojo', c: 0xff5a6a }, { nombre: 'naranja', c: 0xffa53a }, { nombre: 'amarillo', c: 0xffe14d },
  { nombre: 'verde', c: 0x7ee08a }, { nombre: 'celeste', c: 0x7fc8ff }, { nombre: 'violeta', c: 0xb48cff },
];
// colores: cuántos colores se usan · vel: px por segundo · juntos: cuántos caen a la vez
const RONDAS_UNICORNIO = [
  { colores: 3, vel: 110, juntos: 1 },
  { colores: 4, vel: 130, juntos: 2 },
  { colores: 6, vel: 140, juntos: 2 },
  { colores: 6, vel: 160, juntos: 3 },
];
const CARAMELOS_POR_CORAZON = 5;

class EscenaUnicornio extends EscenaNivel {
  constructor() { super('unicornio'); }

  create() {
    this.montar({ nivelId: 'unicornio', numero: 26, corazones: RONDAS_UNICORNIO.length });
    const W = this.W, H = this.H;
    this.ronda = 0; this.puestos = 0;
    this.roma.spr.setVisible(false);   // abajo van los baldes
    this.globo.cont.setPosition(W * 0.5, H * 0.55);
    this.crearTexturas();
    this.squishy = new Squishy(this, W * 0.82, H * 0.37, 'unicornio_chicle', 0.32);
    this.squishy.habilitado = false;
    this.caramelos = [];
    this.pisoY = H * 0.8;
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(30);
    this.armarBaldes();
    this.actualizarCuenta();

    this.input.on('dragstart', (_p, img) => { Sonido.despertar(); if (img.caramelo) { img.caramelo.agarrado = true; img.setScale(1.25); this.globo.ocultar(); } });
    this.input.on('drag', (_p, img, x, y) => { if (img.caramelo && !this.ganado) img.setPosition(x, y); });
    this.input.on('dragend', (_p, img) => { if (img.caramelo) this.soltar(img.caramelo); });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Arrastrá cada caramelo\nal balde de su color!', 2800));
    this.time.delayedCall(1800, () => { this.listo = true; });
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    COLORES_UNICORNIO.forEach((col, i) => {
      if (this.textures.exists('caramelo_' + i)) return;
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(col.c, 1); g.fillTriangle(4, 30, 30, 50, 4, 70); g.fillTriangle(146, 30, 120, 50, 146, 70);
      g.fillStyle(0x2a0f4f, 0.25); g.fillCircle(77, 54, 42);
      g.fillStyle(col.c, 1); g.fillCircle(75, 50, 42);
      g.lineStyle(6, 0xffffff, 0.6); g.beginPath(); g.arc(75, 50, 26, 0.3, 3.6); g.strokePath();
      g.fillStyle(0xffffff, 0.6); g.fillCircle(60, 36, 9);
      g.generateTexture('caramelo_' + i, 150, 100); g.destroy();
    });
  }

  armarBaldes() {
    const W = this.W, H = this.H;
    if (this.baldes) this.baldes.forEach((b) => b.cont.destroy());
    const n = RONDAS_UNICORNIO[this.ronda].colores;
    const usados = COLORES_UNICORNIO.slice(0, n);
    const ancho = Math.min(170, (W * 0.94) / n);
    this.baldes = usados.map((col, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * ancho, y = H * 0.9;
      const cont = this.add.container(x, y).setDepth(15).setScale(0);
      const g = this.add.graphics();
      g.fillStyle(0x2a0f4f, 0.35); g.fillEllipse(4, 92, ancho * 0.9, 26);
      g.fillStyle(col.c, 1); g.fillRoundedRect(-ancho * 0.42, -60, ancho * 0.84, 150, { tl: 6, tr: 6, bl: 30, br: 30 });
      g.fillStyle(0xffffff, 0.35); g.fillRect(-ancho * 0.42, -60, ancho * 0.84, 24);
      g.lineStyle(6, 0x2b1838, 0.7); g.strokeRoundedRect(-ancho * 0.42, -60, ancho * 0.84, 150, { tl: 6, tr: 6, bl: 30, br: 30 });
      cont.add(g);
      this.tweens.add({ targets: cont, scale: 1, duration: 300, delay: i * 60, ease: 'Back.Out' });
      return { i, cont, x, y, ancho };
    });
  }

  actualizarCuenta() { this.cuenta.setText('Caramelos: ' + this.puestos + ' / ' + CARAMELOS_POR_CORAZON); }

  nuevoCaramelo() {
    const r = RONDAS_UNICORNIO[this.ronda];
    const i = Phaser.Math.Between(0, r.colores - 1);
    const s = this.squishy.img;
    const img = this.add.image(Phaser.Math.Between(this.W * 0.15, this.W * 0.85), this.H * 0.3, 'caramelo_' + i).setDepth(20).setScale(0);
    this.tweens.add({ targets: img, scale: 1, duration: 250, ease: 'Back.Out' });
    img.setInteractive({ draggable: true, useHandCursor: true });
    const c = { img, i, agarrado: false };
    img.caramelo = c;
    this.caramelos.push(c);
    this.squishy.sacudir(0.4);
    s.setAngle(-8); this.time.delayedCall(150, () => s.active && s.setAngle(0));
  }

  actualizar(dt) {
    if (this.ganado || !this.listo) return;
    const r = RONDAS_UNICORNIO[this.ronda];
    if (!this.pausa && this.caramelos.length < r.juntos && !this.esperando) {
      this.esperando = true;
      this.time.delayedCall(this.caramelos.length ? 900 : 300, () => { this.esperando = false; if (!this.pausa && !this.ganado) this.nuevoCaramelo(); });
    }
    for (const c of [...this.caramelos]) {
      if (c.agarrado) continue;
      c.img.y += r.vel * dif().vel * dt;
      c.img.angle = Math.sin(this.time.now / 300 + c.i) * 10;
      if (c.img.y > this.pisoY) this.seCayo(c);
    }
  }

  soltar(c) {
    c.agarrado = false;
    c.img.setScale(1);
    if (this.ganado) return;
    const b = this.baldes.find((x) => Math.abs(c.img.x - x.x) < x.ancho * 0.5 && c.img.y > x.y - 150 && c.img.y < x.y + 100);
    if (!b) { if (c.img.y > this.pisoY) this.seCayo(c); return; }   // lo soltó en el aire: sigue cayendo
    if (b.i !== c.i) {
      this.fallo('¡Ese balde es ' + COLORES_UNICORNIO[b.i].nombre + '!\nBuscá el ' + COLORES_UNICORNIO[c.i].nombre);
      Sonido.buu(); Vibrar.v([60, 40, 60]);
      this.tweens.add({ targets: b.cont, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => b.cont.setAngle(0) });
      this.tweens.add({ targets: c.img, y: this.H * 0.45, duration: 400, ease: 'Quad.Out' });
      return;
    }
    // ¡al balde!
    Phaser.Utils.Array.Remove(this.caramelos, c);
    c.img.disableInteractive();
    this.tweens.add({ targets: c.img, x: b.x, y: b.y - 20, scale: 0.4, alpha: 0, duration: 200, onComplete: () => c.img.destroy() });
    this.tweens.add({ targets: b.cont, scaleY: 0.9, scaleX: 1.08, duration: 90, yoyo: true });
    Sonido.tono({ tipo: 'triangle', de: 600 + b.i * 120, dur: 0.12, vol: 0.18 }); Vibrar.toque();
    brillitos(this, b.x, b.y - 60, 8, [COLORES_UNICORNIO[b.i].c, 0xffffff]);
    this.puestos++;
    this.actualizarCuenta();
    if (this.puestos >= CARAMELOS_POR_CORAZON) this.corazonLleno();
  }

  seCayo(c) {
    Phaser.Utils.Array.Remove(this.caramelos, c);
    this.fallos++;
    Sonido.tono({ tipo: 'sine', de: 400, a: 200, dur: 0.15, vol: 0.12 });
    this.tweens.add({ targets: c.img, alpha: 0, y: c.img.y + 40, duration: 250, onComplete: () => c.img.destroy() });
    if (this.fallos % 3 === 1) this.globo.decir('¡Se cayó uno!\nArrastralo antes', 1500);
  }

  corazonLleno() {
    this.puestos = 0;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    this.pausa = true;
    this.caramelos.forEach((c) => this.tweens.add({ targets: c.img, alpha: 0, duration: 250, onComplete: () => c.img.destroy() }));
    this.caramelos = [];
    if (completo) { this.time.delayedCall(400, () => this.transformar()); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_UNICORNIO.length - 1);
    this.actualizarCuenta();
    const r = RONDAS_UNICORNIO[this.ronda];
    this.globo.decir(r.colores > RONDAS_UNICORNIO[this.ronda - 1].colores ? '¡Más colores!' : '¡Ahora caen más!', 1600);
    this.armarBaldes();
    this.time.delayedCall(1400, () => { this.pausa = false; });
  }

  transformar() {
    this.baldes.forEach((b) => this.tweens.add({ targets: b.cont, alpha: 0, duration: 300 }));
    this.cuenta.setVisible(false);
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1 });
  }
}
