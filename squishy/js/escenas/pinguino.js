// =====================================================================
// NIVEL 15 · PINGÜINO · "Patinar inclinando el celu"
// El Pingüino pegajoso patina en un lago congelado. Inclinando el celular
// se lo lleva a comer pescaditos (si el celu no tiene sensor, o si es más
// fácil: mantener el dedo apretado donde querés que vaya).
// ¡Cuidado con los agujeros en el hielo! Si se cae, vuelve a salir y
// pierde un pescadito. 5 pescaditos por corazón; cada vez hay más
// agujeros, y al final se mueven.
// =====================================================================
const RONDAS_PINGUINO = [
  { agujeros: 1, mueven: 0 },
  { agujeros: 2, mueven: 0 },
  { agujeros: 3, mueven: 0 },
  { agujeros: 3, mueven: 40 },
  { agujeros: 4, mueven: 60 },
];
const PECES_POR_CORAZON = 5;

class EscenaPinguino extends EscenaNivel {
  constructor() { super('pinguino'); }

  create() {
    this.montar({ nivelId: 'pinguino', numero: 15 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.comidos = 0;
    this.roma.spr.setVisible(false);   // el hielo ocupa toda la pantalla
    this.globo.cont.setPosition(W * 0.5, H * 0.9);
    this.crearTexturas();
    this.zona = { x0: W * 0.1, x1: W * 0.9, y0: H * 0.29, y1: H * 0.92 };

    this.squishy = new Squishy(this, W / 2, H * 0.6, 'pinguino_chicle', 0.3);
    this.squishy.habilitado = false;
    this.squishy.img.setDepth(10);
    this.p = { x: W / 2, y: H * 0.55, vx: 0, vy: 0 };
    this.cayendo = false;
    this.agujeros = [];
    this.peces = [];
    this.dedo = null;
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(30);
    this.actualizarCuenta();

    // ----- Inclinación del celular -----
    this.incl = { x: 0, y: 0 }; this.beta0 = null; this.haySensor = false;
    this._orientacion = (e) => {
      if (e.gamma == null || e.beta == null) return;
      if (this.beta0 === null) this.beta0 = Phaser.Math.Clamp(e.beta, 10, 70);   // como lo tiene agarrado al empezar
      this.haySensor = true;
      this.incl.x = Phaser.Math.Clamp(e.gamma / 22, -1, 1);
      this.incl.y = Phaser.Math.Clamp((e.beta - this.beta0) / 22, -1, 1);
    };
    window.addEventListener('deviceorientation', this._orientacion);
    this.events.once('shutdown', () => window.removeEventListener('deviceorientation', this._orientacion));

    // ----- Con el dedo: el pingüino va hacia donde apoyás -----
    this.input.on('pointerdown', (p) => {
      Sonido.despertar(); this.globo.ocultar();
      // iPhone pide permiso para el sensor (en Android no hace falta)
      if (!this.pidioPermiso && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        this.pidioPermiso = true; DeviceOrientationEvent.requestPermission().catch(() => {});
      }
      this.dedo = { x: p.x, y: p.y };
    });
    this.input.on('pointermove', (p) => { if (p.isDown) this.dedo = { x: p.x, y: p.y }; });
    this.input.on('pointerup', () => { this.dedo = null; });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.prepararRonda();
    this.time.delayedCall(400, () => this.globo.decir('¡Incliná el celu para\nque patine y coma\npescaditos!', 3000));
    this.time.delayedCall(3600, () => { if (!this.haySensor) this.globo.decir('También podés apoyar\nel dedo donde querés\nque vaya', 2800); });
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('pescadito')) return;
    let g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xff9a3a, 1); g.fillEllipse(48, 40, 70, 44); g.fillTriangle(78, 40, 104, 18, 104, 62);
    g.fillStyle(0xffc46b, 1); g.fillEllipse(44, 34, 40, 18);
    g.fillStyle(0x2b1838, 1); g.fillCircle(30, 36, 5);
    g.generateTexture('pescadito', 110, 80); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x9fd8f5, 1); g.fillEllipse(100, 70, 200, 140);
    g.fillStyle(0x1d3f74, 1); g.fillEllipse(100, 72, 176, 118);
    g.fillStyle(0x0d2450, 1); g.fillEllipse(100, 78, 140, 86);
    g.lineStyle(4, 0x7fb0e0, 0.6); g.strokeEllipse(100, 76, 110, 60);
    g.generateTexture('agujero_hielo', 200, 140); g.destroy();
  }

  actualizarCuenta() { this.cuenta.setText('Pescaditos: ' + this.comidos + ' / ' + PECES_POR_CORAZON); }

  // ---------- Rondas ----------
  prepararRonda() {
    const r = RONDAS_PINGUINO[this.ronda];
    this.agujeros.forEach((a) => a.img.destroy());
    this.agujeros = [];
    for (let k = 0; k < r.agujeros; k++) {
      const pos = this.lugarLibre(260);
      const img = this.add.image(pos.x, pos.y, 'agujero_hielo').setDepth(2).setScale(0);
      this.tweens.add({ targets: img, scale: 1, duration: 400, ease: 'Back.Out' });
      const ang = Math.random() * Math.PI * 2;
      this.agujeros.push({ img, x: pos.x, y: pos.y, r: 80, vx: Math.cos(ang) * r.mueven, vy: Math.sin(ang) * r.mueven });
    }
    while (this.peces.length < 2) this.nuevoPez();
  }

  lugarLibre(lejosPinguino) {
    const z = this.zona;
    for (let k = 0; k < 60; k++) {
      const x = Phaser.Math.Between(z.x0 + 70, z.x1 - 70), y = Phaser.Math.Between(z.y0 + 70, z.y1 - 70);
      if (Phaser.Math.Distance.Between(x, y, this.p.x, this.p.y) < lejosPinguino) continue;
      if (this.agujeros.some((a) => Phaser.Math.Distance.Between(x, y, a.x, a.y) < 230)) continue;
      if (this.peces.some((f) => Phaser.Math.Distance.Between(x, y, f.img.x, f.img.y) < 200)) continue;
      return { x, y };
    }
    return { x: Phaser.Math.Between(z.x0 + 70, z.x1 - 70), y: Phaser.Math.Between(z.y0 + 70, z.y1 - 70) };
  }

  nuevoPez() {
    const pos = this.lugarLibre(300);
    const img = this.add.image(pos.x, pos.y, 'pescadito').setDepth(5).setScale(0);
    this.tweens.add({ targets: img, scale: 1, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: img, angle: { from: -12, to: 12 }, duration: 400, yoyo: true, repeat: -1 });
    this.peces.push({ img });
  }

  // ---------- Patinar ----------
  actualizar(dt) {
    if (this.ganado) return;
    const p = this.p, z = this.zona;
    // los agujeros que se mueven
    for (const a of this.agujeros) {
      a.x += a.vx * dt * dif().vel; a.y += a.vy * dt * dif().vel;
      if (a.x < z.x0 + 90 || a.x > z.x1 - 90) a.vx *= -1;
      if (a.y < z.y0 + 90 || a.y > z.y1 - 90) a.vy *= -1;
      a.img.setPosition(a.x, a.y);
    }
    if (this.cayendo || this.pausa) { this.ubicar(); return; }
    // empuje: el sensor, o el dedo si está apoyado
    let ax = this.incl.x, ay = this.incl.y;
    if (this.dedo) {
      const dx = this.dedo.x - p.x, dy = this.dedo.y - p.y, d = Math.hypot(dx, dy);
      if (d > 20) { ax = dx / d; ay = dy / d; } else { ax = 0; ay = 0; }
    }
    const fuerza = 1500 * dif().vel;
    p.vx += ax * fuerza * dt; p.vy += ay * fuerza * dt;
    // el hielo resbala: frena poquito
    const freno = Math.pow(0.35, dt);
    p.vx *= freno; p.vy *= freno;
    const max = 750;
    const v = Math.hypot(p.vx, p.vy);
    if (v > max) { p.vx *= max / v; p.vy *= max / v; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    // rebota en la nieve del borde
    if (p.x < z.x0) { p.x = z.x0; p.vx = Math.abs(p.vx) * 0.5; }
    if (p.x > z.x1) { p.x = z.x1; p.vx = -Math.abs(p.vx) * 0.5; }
    if (p.y < z.y0) { p.y = z.y0; p.vy = Math.abs(p.vy) * 0.5; }
    if (p.y > z.y1) { p.y = z.y1; p.vy = -Math.abs(p.vy) * 0.5; }
    this.ubicar();
    // ¿comió un pescadito?
    for (const f of [...this.peces]) if (Phaser.Math.Distance.Between(p.x, p.y, f.img.x, f.img.y) < 85) this.comer(f);
    // ¿se cayó en un agujero?
    for (const a of this.agujeros) if (Phaser.Math.Distance.Between(p.x, p.y, a.x, a.y) < a.r * 0.7) { this.caerse(a); break; }
  }

  ubicar() {
    const img = this.squishy.img;
    if (!this.cayendo) {
      img.setPosition(this.p.x, this.p.y + 60);
      img.setAngle(Phaser.Math.Clamp(this.p.vx * 0.025, -18, 18));
      img.setFlipX(this.p.vx < -20);
    }
  }

  comer(f) {
    Phaser.Utils.Array.Remove(this.peces, f);
    this.tweens.killTweensOf(f.img);
    this.tweens.add({ targets: f.img, scale: 0, x: this.p.x, y: this.p.y, duration: 150, onComplete: () => f.img.destroy() });
    Sonido.plop(); Vibrar.toque();
    this.squishy.sacudir(0.5);
    brillitos(this, this.p.x, this.p.y - 40, 6, [0xff9a3a, 0xffffff]);
    this.comidos++;
    this.actualizarCuenta();
    if (this.comidos >= PECES_POR_CORAZON) { this.corazonLleno(); return; }
    this.nuevoPez();
  }

  caerse(a) {
    this.cayendo = true;
    this.fallo(Phaser.Utils.Array.GetRandom(['¡Splash! Se cayó\nal agua', '¡Uy! ¡Al agua!']));
    this.comidos = Math.max(0, this.comidos - 1);
    this.actualizarCuenta();
    Sonido.buu(); Vibrar.v([100, 50, 100]);
    const img = this.squishy.img;
    this.tweens.add({ targets: img, x: a.x, y: a.y + 30, scale: 0.05, angle: 200, duration: 450, ease: 'Quad.In' });
    this.time.delayedCall(450, () => brillitos(this, a.x, a.y, 14, [0x9fd8f5, 0xffffff]));
    this.time.delayedCall(1100, () => {
      // sale en un lugar seguro, quietito
      const pos = this.lugarLibre(0);
      this.p = { x: pos.x, y: pos.y, vx: 0, vy: 0 };
      img.setPosition(pos.x, pos.y + 60).setAngle(0);
      this.tweens.add({ targets: img, scale: 0.3, duration: 350, ease: 'Back.Out', onComplete: () => { this.cayendo = false; } });
      this.dedo = null;
    });
  }

  corazonLleno() {
    this.comidos = 0;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.transformar(); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_PINGUINO.length - 1);
    this.actualizarCuenta();
    this.pausa = true;
    this.p.vx = 0; this.p.vy = 0;
    this.globo.decir(['¡Ñam! Más agujeros...', '¡Qué buen patinador!', '¡Ojo! Ahora los\nagujeros se mueven', '¡El último!'][Math.min(this.aciertos - 1, 3)], 1700);
    this.time.delayedCall(800, () => { this.prepararRonda(); this.pausa = false; });
  }

  transformar() {
    this.peces.forEach((f) => f.img.destroy()); this.peces = [];
    this.agujeros.forEach((a) => this.tweens.add({ targets: a.img, scale: 0, duration: 300 }));
    this.cuenta.setVisible(false);
    this.roma.spr.setVisible(true);
    this.squishy.img.setAngle(0).setFlipX(false);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.95 });
  }
}
