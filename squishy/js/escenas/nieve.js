// =====================================================================
// NIVEL 18 · MUÑEQUITO DE NIEVE · "Guerra de bolas de nieve"
// (fusión de reventar + esquivar)
// Muñequitos pegajosos asoman detrás de los 3 fuertes de nieve: tocalos
// para tirarles una bola. Pero ellos también te tiran: las bolas vienen
// hacia la pantalla, cada vez más grandes. ¡Tocalas para frenarlas antes
// de que te peguen! 8 punterías por corazón, 4 corazones.
// =====================================================================
// visible: ms que se quedan asomados · cada: ms entre que asoman · tiran: chance de tirar una bola
const RONDAS_NIEVE = [
  { visible: 1600, cada: 950, tiran: 0 },
  { visible: 1400, cada: 850, tiran: 0.3 },
  { visible: 1250, cada: 760, tiran: 0.42 },
  { visible: 1100, cada: 700, tiran: 0.52 },
];
const PUNTERIAS_POR_CORAZON = 8;
const FUERTES_NIEVE = [[204, 782], [540, 706], [874, 782]];   // arriba de cada fuerte, en píxeles del fondo de Gemini

class EscenaNieve extends EscenaNivel {
  constructor() { super('nieve'); }

  create() {
    this.montar({ nivelId: 'nieve', numero: 18, corazones: RONDAS_NIEVE.length });
    const W = this.W, H = this.H;
    this.ronda = 0; this.punterias = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.62);
    this.crearTexturas();
    const hayFondo = this.textures.exists('fondo_nivel_nieve');
    this.fuertes = FUERTES_NIEVE.map(([px, py]) => {
      const p = puntoFondo(this, px, py);
      // sin el fondo de Gemini, se dibuja un fuertecito
      if (!hayFondo) { const g = this.add.graphics().setDepth(4); g.fillStyle(0xf4f8ff, 1); g.fillRoundedRect(p.x - 110, p.y, 220, 110, 16); }
      return { x: p.x, y: p.y + 14, k: p.k, quien: null };
    });
    this.bolas = [];
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(30);
    this.actualizarCuenta();
    this.manchas = this.add.graphics().setDepth(45);

    this.input.on('pointerdown', (p) => this.tocar(p));
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Tocá a los muñequitos\nque asoman para\ntirarles nieve!', 2800));
    this.time.delayedCall(2600, () => this.empezar());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('bola_nieve')) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb8c8e0, 1); g.fillCircle(52, 54, 48);
    g.fillStyle(0xffffff, 1); g.fillCircle(50, 50, 46);
    g.fillStyle(0xdfe9f7, 1); g.fillCircle(62, 64, 18); g.fillCircle(34, 62, 10);
    g.generateTexture('bola_nieve', 104, 104); g.destroy();
  }

  actualizarCuenta() { this.cuenta.setText('Punterías: ' + this.punterias + ' / ' + PUNTERIAS_POR_CORAZON); }

  empezar() {
    const r = RONDAS_NIEVE[this.ronda];
    if (this.salida) this.salida.remove();
    this.salida = this.time.addEvent({ delay: r.cada * dif().tiempo, loop: true, callback: () => this.asomar() });
  }

  // ---------- Muñequitos que asoman ----------
  asomar() {
    if (this.ganado || this.pausa) return;
    const r = RONDAS_NIEVE[this.ronda];
    const libres = this.fuertes.filter((f) => !f.quien);
    if (!libres.length) return;
    const f = Phaser.Utils.Array.GetRandom(libres);
    const esc = 0.27 * f.k;
    const img = this.add.image(f.x + Phaser.Math.Between(-40, 40), f.y, fotoSquishy(this, 'nieve_chicle')).setOrigin(...ORIGEN_SQUISHY).setDepth(3).setScale(esc, 0);
    const q = { img, f, vivo: true };
    f.quien = q;
    this.tweens.add({ targets: img, scaleY: esc, duration: 180, ease: 'Back.Out' });
    // a veces tira una bola antes de esconderse
    if (Math.random() < r.tiran) this.time.delayedCall(450, () => { if (q.vivo) this.tirarBola(q); });
    q.timer = this.time.delayedCall(r.visible * dif().tiempo, () => this.esconder(q));
  }

  esconder(q) {
    if (!q.vivo) return;
    q.vivo = false; q.f.quien = null;
    if (q.timer) q.timer.remove();
    this.tweens.add({ targets: q.img, scaleY: 0, duration: 150, onComplete: () => q.img.destroy() });
  }

  // ---------- Bolas que te tiran ----------
  tirarBola(q) {
    const W = this.W, H = this.H;
    const img = this.add.image(q.img.x, q.img.y - 80, 'bola_nieve').setDepth(40).setScale(0.3);
    const b = { img, t: 0, x0: img.x, y0: img.y, x1: Phaser.Math.Between(W * 0.25, W * 0.75), y1: Phaser.Math.Between(H * 0.55, H * 0.75), dur: 1.7 * dif().tiempo };
    this.bolas.push(b);
    Sonido.tono({ tipo: 'sine', de: 500, a: 250, dur: 0.2, vol: 0.12 });
    q.img.setAngle(-10); this.time.delayedCall(150, () => q.img.active && q.img.setAngle(0));
    if (!this.avisoBola) { this.avisoBola = true; this.globo.decir('¡Te tiran! Tocá la bola\npara frenarla', 2200); this.roma.sorprenderse(); }
  }

  actualizar(dt) {
    if (this.ganado) return;
    for (const b of [...this.bolas]) {
      b.t += dt / b.dur;
      const t = Math.min(1, b.t);
      // viene hacia vos: avanza y crece
      b.img.setPosition(b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t - Math.sin(t * Math.PI) * 120);
      b.img.setScale(0.3 + t * t * 3.2);
      if (t >= 1) this.meDio(b);
    }
  }

  tocar(p) {
    Sonido.despertar();
    if (this.ganado || this.pausa) return;
    this.globo.ocultar();
    // primero las bolas que vienen (son lo más urgente)
    for (const b of this.bolas) {
      if (Phaser.Math.Distance.Between(p.x, p.y, b.img.x, b.img.y) < 52 * b.img.scale + 60) { this.frenar(b); return; }
    }
    const q = this.fuertes.map((f) => f.quien).find((x) => x && x.vivo && Math.abs(p.x - x.img.x) < 120 && p.y < x.f.y + 60 && p.y > x.f.y - 230);
    if (q) this.punteria(q);
  }

  frenar(b) {
    Phaser.Utils.Array.Remove(this.bolas, b);
    Sonido.plop(); Vibrar.toque();
    brillitos(this, b.img.x, b.img.y, 10, [0xffffff, 0xdfe9f7]);
    this.tweens.add({ targets: b.img, scale: b.img.scale * 1.3, alpha: 0, duration: 200, onComplete: () => b.img.destroy() });
  }

  meDio(b) {
    Phaser.Utils.Array.Remove(this.bolas, b);
    b.img.destroy();
    this.fallo(Phaser.Utils.Array.GetRandom(['¡Plaf! Te dieron', '¡Uy! ¡Nieve en la cara!']));
    this.punterias = Math.max(0, this.punterias - 1);
    this.actualizarCuenta();
    Sonido.buu(); Vibrar.v([100, 50, 100]);
    sacudirPantalla(this, 250, 12);
    // manchón de nieve en la pantalla que se va
    const g = this.manchas;
    g.clear(); g.setAlpha(1);
    g.fillStyle(0xffffff, 0.95);
    for (let k = 0; k < 9; k++) g.fillCircle(b.x1 + Phaser.Math.Between(-150, 150), b.y1 + Phaser.Math.Between(-120, 120), Phaser.Math.Between(40, 95));
    this.tweens.add({ targets: g, alpha: 0, duration: 900, delay: 500 });
  }

  // le tirás una bola al muñequito
  punteria(q) {
    q.vivo = false; q.f.quien = null; q.timer.remove();
    const bola = this.add.image(this.W * 0.25, this.H * 0.82, 'bola_nieve').setDepth(20).setScale(1.2);
    this.tweens.add({ targets: bola, x: q.img.x, y: q.img.y - 70 * q.f.k, scale: 0.4, duration: 220, ease: 'Quad.Out', onComplete: () => {
      bola.destroy();
      brillitos(this, q.img.x, q.img.y - 70, 12, [0xffffff, 0xff6fb5]);
      this.tweens.add({ targets: q.img, scaleY: 0, scaleX: q.img.scaleX * 1.3, alpha: 0, duration: 200, onComplete: () => q.img.destroy() });
    } });
    Sonido.soltar(); Vibrar.toque();
    this.punterias++;
    this.actualizarCuenta();
    if (this.punterias >= PUNTERIAS_POR_CORAZON) this.corazonLleno();
  }

  corazonLleno() {
    this.punterias = 0;
    const completo = this.llenarCorazon();
    this.pausa = true;
    this.fuertes.forEach((f) => f.quien && this.esconder(f.quien));
    [...this.bolas].forEach((b) => this.frenar(b));
    if (completo) { this.time.delayedCall(400, () => this.transformar()); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_NIEVE.length - 1);
    this.actualizarCuenta();
    this.globo.decir(['¡Ahora te tiran ellos!\nTocá las bolas', '¡Bien! ¡Más rápido!', '¡El último!'][Math.min(this.aciertos - 1, 2)], 2000);
    this.time.delayedCall(1800, () => { this.pausa = false; this.empezar(); });
  }

  transformar() {
    if (this.salida) this.salida.remove();
    this.cuenta.setVisible(false);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    // aparece el Muñequito grande
    this.squishy = new Squishy(this, this.W / 2, this.H * 0.66, 'nieve_chicle', 0.2);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.9 });
  }
}
