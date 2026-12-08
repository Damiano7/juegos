// =====================================================================
// NIVEL 23 · AJOLOTE · "Contar burbujas"
// Flotan burbujas con números. Hay que reventarlas EN ORDEN: 1, 2, 3...
// Después de 2 en 2, para atrás, y de 5 en 5. En las últimas también hay
// burbujas "de más" (números que no van): esas no se tocan.
// Una cuenta por corazón: 5 corazones.
// =====================================================================
const CUENTAS_AJOLOTE = [
  { titulo: 'Del 1 al 6', numeros: [1, 2, 3, 4, 5, 6], extra: [] },
  { titulo: 'Del 1 al 9', numeros: [1, 2, 3, 4, 5, 6, 7, 8, 9], extra: [] },
  { titulo: 'De 2 en 2', numeros: [2, 4, 6, 8, 10, 12], extra: [3, 7, 11] },
  { titulo: 'Para atrás: del 8 al 1', numeros: [8, 7, 6, 5, 4, 3, 2, 1], extra: [] },
  { titulo: 'De 5 en 5', numeros: [5, 10, 15, 20, 25, 30], extra: [12, 18, 23] },
];
const COLORES_BURBUJA = [0x7fd3ee, 0xff9fd0, 0x9be58a, 0xffe14d, 0xc9a7ff];

class EscenaAjolote extends EscenaNivel {
  constructor() { super('ajolote'); }

  create() {
    this.montar({ nivelId: 'ajolote', numero: 23, corazones: CUENTAS_AJOLOTE.length });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.zona = { x0: 120, x1: W - 120, y0: H * 0.33, y1: H * 0.74 };
    this.squishy = new Squishy(this, W * 0.78, H * 0.97, 'ajolote_chicle', 0.38);
    this.squishy.habilitado = false;
    this.burbujas = [];
    this.cartel = this.add.text(W / 2, H * 0.27, '', estiloTexto(54, COLORES.amarillo)).setOrigin(0.5).setDepth(30);
    this.input.on('gameobjectdown', (_p, obj) => { Sonido.despertar(); if (obj.burbuja) this.tocar(obj.burbuja); });
    const alActualizar = (_t, dt) => this.mover(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Reventá las burbujas\nen orden: 1, 2, 3...!', 2600));
    this.time.delayedCall(1200, () => this.nuevaCuenta());
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  nuevaCuenta() {
    const c = CUENTAS_AJOLOTE[this.ronda], z = this.zona;
    this.siguiente = 0;
    this.cartel.setText(c.titulo).setScale(0);
    this.tweens.add({ targets: this.cartel, scale: 1, duration: 300, ease: 'Back.Out' });
    const todos = Phaser.Utils.Array.Shuffle([...c.numeros, ...c.extra]);
    const lugares = [];
    this.burbujas = todos.map((n, i) => {
      // lugar sin pisar a las otras
      let x, y;
      for (let k = 0; k < 40; k++) {
        x = Phaser.Math.Between(z.x0, z.x1); y = Phaser.Math.Between(z.y0, z.y1);
        if (lugares.every((l) => Phaser.Math.Distance.Between(x, y, l.x, l.y) > 210)) break;
      }
      lugares.push({ x, y });
      const color = COLORES_BURBUJA[i % COLORES_BURBUJA.length];
      const cont = this.add.container(x, y).setDepth(20).setScale(0);
      const g = this.add.graphics();
      g.fillStyle(color, 0.35); g.fillCircle(0, 0, 92);
      g.lineStyle(7, color, 1); g.strokeCircle(0, 0, 92);
      g.fillStyle(0xffffff, 0.7); g.fillEllipse(-34, -42, 40, 22);
      const t = this.add.text(0, 4, String(n), estiloTexto(78, '#ffffff', COLORES.tinta)).setOrigin(0.5);
      const zonaToque = this.add.circle(0, 0, 100, 0xffffff, 0.001);
      cont.add([g, t, zonaToque]);
      zonaToque.setInteractive({ useHandCursor: true });
      const ang = Math.random() * Math.PI * 2, vel = 35 + this.ronda * 12;
      const b = { n, cont, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, fase: Math.random() * 6, viva: true };
      zonaToque.burbuja = b;
      this.tweens.add({ targets: cont, scale: 1, duration: 300, delay: 300 + i * 70, ease: 'Back.Out' });
      return b;
    });
    this.squishy.sacudir(0.6);
  }

  mover(dt) {
    const z = this.zona;
    for (const b of this.burbujas) {
      if (!b.viva) continue;
      b.fase += dt;
      b.cont.x += b.vx * dt * dif().vel; b.cont.y += (b.vy + Math.sin(b.fase * 2) * 20) * dt * dif().vel;
      if (b.cont.x < z.x0 || b.cont.x > z.x1) { b.vx *= -1; b.cont.x = Phaser.Math.Clamp(b.cont.x, z.x0, z.x1); }
      if (b.cont.y < z.y0 || b.cont.y > z.y1) { b.vy *= -1; b.cont.y = Phaser.Math.Clamp(b.cont.y, z.y0, z.y1); }
    }
  }

  tocar(b) {
    if (this.ganado || !b.viva || this.ocupado) return;
    this.globo.ocultar();
    const c = CUENTAS_AJOLOTE[this.ronda];
    if (b.n !== c.numeros[this.siguiente]) {
      this.fallo(c.extra.includes(b.n) ? '¡Ese número no va!' : '¡Ese no! ¿Cuál\nsigue después del ' + (this.siguiente ? c.numeros[this.siguiente - 1] : '...') + '?');
      if (!this.siguiente) this.globo.decir('¡Ese no! Empezá\npor el ' + c.numeros[0], 1800);
      Sonido.buu(); Vibrar.v([60, 40, 60]);
      this.tweens.add({ targets: b.cont, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => b.cont.setAngle(0) });
      return;
    }
    // ¡plop!
    b.viva = false;
    this.siguiente++;
    Sonido.tono({ tipo: 'triangle', de: 500 + this.siguiente * 70, dur: 0.1, vol: 0.18 }); Sonido.plop(); Vibrar.toque();
    brillitos(this, b.cont.x, b.cont.y, 10, [0xffffff, 0x9fd8f5]);
    this.tweens.add({ targets: b.cont, scale: 1.4, alpha: 0, duration: 180, onComplete: () => b.cont.destroy() });
    if (this.siguiente >= c.numeros.length) this.cuentaLista();
  }

  cuentaLista() {
    this.ocupado = true;
    this.ronda++;
    // las burbujas de más se van
    this.burbujas.forEach((b) => { if (b.viva) { b.viva = false; this.tweens.add({ targets: b.cont, alpha: 0, y: b.cont.y - 200, duration: 400, onComplete: () => b.cont.destroy() }); } });
    Sonido.soltar(); Vibrar.soltar();
    this.squishy.sacudir(1);
    const completo = this.llenarCorazon();
    if (completo) { this.time.delayedCall(500, () => this.transformar()); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Qué bien contás!', '¡Blub! ¡Perfecto!', '¡Muy bien!']), 1300);
    this.time.delayedCall(1500, () => { this.ocupado = false; this.nuevaCuenta(); });
  }

  transformar() {
    this.cartel.setVisible(false);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1 });
  }
}
