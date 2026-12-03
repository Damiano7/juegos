// =====================================================================
// NIVEL 5 · MURCIÉLAGO SQUISH · "Atrapalo con un lazo"
// El murciélago vuela por la pantalla. Hay que dibujar con el dedo un
// lazo (una vuelta) que lo rodee. Cada vez vuela más rápido, y al final
// hace piques de golpe.
// =====================================================================
const RONDAS_MURCIELAGO = [
  { vel: 260, piques: false },
  { vel: 330, piques: false },
  { vel: 400, piques: false },
  { vel: 460, piques: true },
  { vel: 520, piques: true },
];

class EscenaMurcielago extends EscenaNivel {
  constructor() { super('murcielago'); }

  create() {
    this.montar({ nivelId: 'murcielago', numero: 5 });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.zona = { x0: 190, x1: W - 190, y0: H * 0.34, y1: H * 0.74 };
    this.squishy = new Squishy(this, W / 2, H * 0.55, 'murcielago_halloween', 0.45);
    this.squishy.habilitado = false;
    this.vel = { x: 1, y: 0.4 };
    this.cambio = 0; this.pique = 0;
    this.trazo = [];
    this.gLazo = this.add.graphics().setDepth(20);

    this.input.on('pointerdown', (p) => { Sonido.despertar(); if (this.puedeDibujar()) { this.trazo = [{ x: p.x, y: p.y }]; this.globo.ocultar(); } });
    this.input.on('pointermove', (p) => { if (p.isDown && this.trazo.length && this.puedeDibujar()) this.agregarPunto(p); });
    this.input.on('pointerup', () => this.soltarLazo());
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.time.delayedCall(450, () => this.globo.decir('¡Dibujá con el dedo\nun lazo alrededor\ndel murciélago!', 3200));
  }

  puedeDibujar() { return !this.ocupado && !this.ganado; }

  // estrellas más generosas: dibujar un lazo es difícil
  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  centroMurcielago() {
    const img = this.squishy.img;
    return { x: img.x, y: img.y + this.squishy.centro.y * img.scaleY };
  }

  // ---------- Vuelo ----------
  actualizar(dt) {
    this.dibujarLazo();
    if (this.ocupado || this.ganado) return;
    const r = RONDAS_MURCIELAGO[this.ronda], img = this.squishy.img, z = this.zona;
    this.cambio -= dt;
    if (this.cambio <= 0) {   // cambia de dirección cada tanto
      const ang = Math.random() * Math.PI * 2;
      this.vel = { x: Math.cos(ang), y: Math.sin(ang) * 0.7 };
      this.cambio = Phaser.Math.FloatBetween(0.8, 1.8);
      if (r.piques && Math.random() < 0.45) this.pique = 0.45;
    }
    this.pique = Math.max(0, this.pique - dt);
    const v = r.vel * dif().vel * (this.pique > 0 ? 2 : 1);
    img.x += this.vel.x * v * dt; img.y += this.vel.y * v * dt;
    if (img.x < z.x0 || img.x > z.x1) { this.vel.x *= -1; img.x = Phaser.Math.Clamp(img.x, z.x0, z.x1); }
    if (img.y < z.y0 || img.y > z.y1) { this.vel.y *= -1; img.y = Phaser.Math.Clamp(img.y, z.y0, z.y1); }
    img.setFlipX(this.vel.x < 0);
  }

  // ---------- Lazo ----------
  agregarPunto(p) {
    const u = this.trazo[this.trazo.length - 1];
    if (Phaser.Math.Distance.Between(u.x, u.y, p.x, p.y) < 14) return;
    this.trazo.push({ x: p.x, y: p.y });
    if (this.trazo.length % 3 === 0) Vibrar.v(8);
    // si ya cerró la vuelta alrededor del murciélago, se atrapa sin esperar a soltar
    const ini = this.trazo[0];
    if (this.trazo.length > 20 && this.largo() > 600 && Phaser.Math.Distance.Between(ini.x, ini.y, p.x, p.y) < 90 && this.adentro()) this.atrapado();
  }

  largo() {
    let l = 0;
    for (let i = 1; i < this.trazo.length; i++) l += Phaser.Math.Distance.Between(this.trazo[i - 1].x, this.trazo[i - 1].y, this.trazo[i].x, this.trazo[i].y);
    return l;
  }

  // ¿el murciélago quedó adentro de la vuelta? (se cierra el lazo uniendo el final con el principio)
  adentro() {
    const c = this.centroMurcielago(), pts = this.trazo;
    let dentro = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > c.y) !== (b.y > c.y) && c.x < ((b.x - a.x) * (c.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
    }
    return dentro;
  }

  soltarLazo() {
    if (!this.trazo.length || this.ocupado || this.ganado) { this.trazo = []; return; }
    const ok = this.trazo.length > 10 && this.largo() > 450 && this.adentro();
    if (ok) { this.atrapado(); return; }
    if (this.trazo.length > 10) {
      this.fallo(Phaser.Utils.Array.GetRandom(['¡Casi! Dale toda\nla vuelta', '¡Se escapó!\nOtra vez']));
      Sonido.buu();
    }
    this.borrarLazo();
  }

  borrarLazo() {
    const viejo = this.trazo;
    this.trazo = [];
    this.lazoViejo = viejo; this.alfaViejo = 1;
    this.tweens.addCounter({ from: 1, to: 0, duration: 350, onUpdate: (tw) => { this.alfaViejo = tw.getValue(); } });
  }

  dibujarLazo() {
    const g = this.gLazo;
    g.clear();
    const dibujar = (pts, alfa) => {
      if (pts.length < 2) return;
      g.lineStyle(26, 0xffe14d, 0.25 * alfa); g.strokePoints(pts, false);
      g.lineStyle(12, 0xffe14d, alfa); g.strokePoints(pts, false);
      g.lineStyle(4, 0xffffff, 0.8 * alfa); g.strokePoints(pts, false);
    };
    if (this.lazoViejo && this.alfaViejo > 0) dibujar(this.lazoViejo, this.alfaViejo);
    dibujar(this.trazo, 1);
  }

  atrapado() {
    this.ocupado = true;
    const s = this.squishy, c = this.centroMurcielago();
    this.trazo = [];
    // el lazo se cierra alrededor del murciélago
    const anillo = this.add.circle(c.x, c.y, 180).setStrokeStyle(14, 0xffe14d).setDepth(21);
    this.tweens.add({ targets: anillo, scale: 0.45, duration: 300, ease: 'Back.In' });
    Sonido.soltar(); Vibrar.soltar();
    s.sacudir(1);
    this.tweens.add({ targets: s.img, angle: 360, duration: 600 });
    this.ronda++;
    const completo = this.llenarCorazon();
    this.time.delayedCall(650, () => {
      anillo.destroy();
      s.img.setAngle(0);
      if (completo) { this.transformar(); return; }
      this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Te atrapé!', '¡Bien ahí!', '¡Ahora va más rápido!']), 1400);
      // se suelta y sale volando a otro lado
      brillitos(this, c.x, c.y, 10, [0xc9a7ff, 0xffffff]);
      s.img.setPosition(Phaser.Math.Between(this.zona.x0, this.zona.x1), this.zona.y0);
      this.ocupado = false;
    });
  }

  transformar() {
    this.gLazo.clear();
    this.squishy.img.setFlipX(false);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 0.9 });
  }
}
