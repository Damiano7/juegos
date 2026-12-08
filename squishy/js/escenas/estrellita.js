// =====================================================================
// NIVEL 27 · ESTRELLITA · "Unir los puntos"
// En el cielo hay estrellitas con números. Pasá el dedo (o tocalas) en
// orden: 1, 2, 3... y se van uniendo con una línea brillante. Al final
// aparece un dibujo de estrellas (una constelación).
// 4 dibujos, cada uno con más puntos: 4 corazones.
// Tocar un número que no sigue cuenta como error.
// =====================================================================
// los dibujos, en coordenadas de -1 a 1
const CONSTELACIONES = [
  { nombre: 'una casita', pts: [[-0.6, 0.7], [-0.6, -0.1], [0, -0.75], [0.6, -0.1], [0.6, 0.7], [-0.6, 0.7]] },
  { nombre: 'un corazón', pts: [[0, 0.8], [-0.7, 0.05], [-0.75, -0.45], [-0.4, -0.75], [0, -0.45], [0.4, -0.75], [0.75, -0.45], [0.7, 0.05], [0, 0.8]] },
  { nombre: 'una luna', pts: [[0.2, -0.85], [-0.35, -0.65], [-0.7, -0.2], [-0.7, 0.25], [-0.35, 0.7], [0.2, 0.85], [-0.05, 0.4], [-0.15, 0], [-0.05, -0.4], [0.2, -0.85]] },
  { nombre: 'un unicornio', pts: [[-0.75, 0.8], [-0.65, 0.1], [-0.2, -0.05], [0.25, -0.05], [0.35, -0.45], [0.7, -0.9], [0.55, -0.3], [0.8, -0.15], [0.65, 0.1], [0.45, 0.1], [0.45, 0.8], [0.25, 0.8], [0.2, 0.3], [-0.45, 0.3], [-0.5, 0.8], [-0.75, 0.8]] },
];

class EscenaEstrellita extends EscenaNivel {
  constructor() { super('estrellita'); }

  create() {
    this.montar({ nivelId: 'estrellita', numero: 27, corazones: CONSTELACIONES.length });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.roma.spr.setVisible(false);
    this.globo.cont.setPosition(W * 0.5, H * 0.92);
    this.centro = { x: W / 2, y: H * 0.56 };
    this.tam = Math.min(W * 0.42, H * 0.26);
    this.gLineas = this.add.graphics().setDepth(5);
    this.puntos = [];
    this.estrellitaChica = this.add.image(W * 0.16, H * 0.33, fotoSquishy(this, 'estrellita_chicle')).setOrigin(...ORIGEN_SQUISHY).setScale(0.24).setDepth(8);
    this.tweens.add({ targets: this.estrellitaChica, angle: { from: -10, to: 10 }, duration: 800, yoyo: true, repeat: -1 });

    this.input.on('pointerdown', (p) => { Sonido.despertar(); this.globo.ocultar(); this.tocar(p, true); });
    this.input.on('pointermove', (p) => { if (p.isDown) { this.dedo = { x: p.x, y: p.y }; this.tocar(p, false); } });
    this.input.on('pointerup', () => { this.dedo = null; this.dibujarLineas(); });
    this.time.delayedCall(400, () => this.globo.decir('¡Uní las estrellitas en\norden: 1, 2, 3...!', 2600));
    this.time.delayedCall(700, () => this.armar());
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  armar() {
    const c = CONSTELACIONES[this.ronda];
    this.puntos.forEach((p) => p.cont.destroy());
    // el último punto repite el primero (se cierra la figura): no se dibuja dos veces
    const cierra = c.pts.length > 1 && c.pts[0][0] === c.pts[c.pts.length - 1][0] && c.pts[0][1] === c.pts[c.pts.length - 1][1];
    const lista = cierra ? c.pts.slice(0, -1) : c.pts;
    this.cierra = cierra;
    this.puntos = lista.map(([fx, fy], i) => {
      const x = this.centro.x + fx * this.tam, y = this.centro.y + fy * this.tam;
      const cont = this.add.container(x, y).setDepth(10).setScale(0);
      const brillo = this.add.circle(0, 0, 46, 0xffe14d, 0.25);
      const est = this.add.image(0, 0, 'chispa').setTint(0xffffff).setScale(0.75);
      const num = this.add.text(0, -62, String(i + 1), estiloTexto(44, '#ffffff', COLORES.tinta)).setOrigin(0.5);
      cont.add([brillo, est, num]);
      this.tweens.add({ targets: cont, scale: 1, duration: 250, delay: i * 60, ease: 'Back.Out' });
      return { x, y, cont, est, brillo, i, unida: false };
    });
    this.siguiente = 0;
    this.listo = false;
    this.dibujarLineas();
  }

  tocar(p, esToque) {
    if (this.ganado || this.listo || !this.puntos.length) return;
    const q = this.puntos.find((x) => Phaser.Math.Distance.Between(p.x, p.y, x.x, x.y) < 70);
    if (!q) return;
    if (q.i === this.siguiente) { this.unir(q); return; }
    // tocó uno que no sigue (pasar el dedo por encima de otro no cuenta: sólo tocarlo)
    if (esToque && !q.unida) {
      this.fallo('¡Ese no! Buscá el ' + (this.siguiente + 1));
      Sonido.buu(); Vibrar.v([50, 30, 50]);
      this.tweens.add({ targets: q.cont, angle: { from: -15, to: 15 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => q.cont.setAngle(0) });
    }
  }

  unir(q) {
    q.unida = true;
    q.est.setTint(0xffe14d);
    this.tweens.add({ targets: q.cont, scale: 1.3, duration: 120, yoyo: true });
    Sonido.tono({ tipo: 'triangle', de: 700 + q.i * 60, dur: 0.12, vol: 0.16 }); Vibrar.toque();
    this.siguiente++;
    this.dibujarLineas();
    if (this.siguiente >= this.puntos.length) this.dibujoListo();
  }

  dibujarLineas() {
    const g = this.gLineas, P = this.puntos;
    g.clear();
    const unidas = P.filter((p) => p.unida);
    const linea = unidas.map((p) => ({ x: p.x, y: p.y }));
    if (this.listo && this.cierra) linea.push({ x: P[0].x, y: P[0].y });
    if (linea.length > 1) {
      g.lineStyle(26, 0xffe14d, 0.25); g.strokePoints(linea, false);
      g.lineStyle(10, 0xfff6c0, 1); g.strokePoints(linea, false);
    }
    // una línea finita desde la última estrella hasta el dedo
    if (this.dedo && unidas.length && !this.listo) {
      const u = unidas[unidas.length - 1];
      g.lineStyle(6, 0xffffff, 0.5); g.lineBetween(u.x, u.y, this.dedo.x, this.dedo.y);
    }
  }

  dibujoListo() {
    this.listo = true;
    this.dibujarLineas();
    Sonido.soltar(); Vibrar.soltar();
    this.puntos.forEach((p, i) => this.time.delayedCall(i * 60, () => brillitos(this, p.x, p.y, 4, [0xffe14d, 0xffffff])));
    const c = CONSTELACIONES[this.ronda];
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.time.delayedCall(900, () => this.transformar()); return; }
    this.globo.decir('¡Es ' + c.nombre + '!', 1500);
    this.time.delayedCall(1800, () => {
      this.puntos.forEach((p) => this.tweens.add({ targets: p.cont, scale: 0, duration: 200 }));
      this.tweens.add({ targets: this.gLineas, alpha: 0, duration: 300, onComplete: () => { this.gLineas.setAlpha(1); this.armar(); } });
    });
  }

  transformar() {
    const W = this.W, H = this.H;
    this.puntos.forEach((p) => this.tweens.add({ targets: p.cont, alpha: 0, duration: 300 }));
    this.tweens.add({ targets: this.gLineas, alpha: 0, duration: 300 });
    this.estrellitaChica.destroy();
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W / 2, H * 0.66, 'estrellita_chicle', 0.2);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: W / 2, y: H * 0.66, escala: 0.95 });
  }
}
