// =====================================================================
// NIVEL 24 · MEDUSA · "A oscuras" (fusión linterna + reventar)
// El fondo del mar está oscurísimo. Mover el dedo alumbra con la linterna.
// Medusitas pegajosas se esconden en la oscuridad: cuando las alumbrás,
// tocalas para despegarles el chicle. ¡Pero ojo con los pececitos!
// A esos no hay que tocarlos. En las últimas, las medusitas escapan de la luz.
// 6 medusitas por corazón, 4 corazones.
// =====================================================================
const RONDAS_MEDUSA = [
  { juntas: 2, peces: 1, huyen: 0 },
  { juntas: 3, peces: 2, huyen: 0 },
  { juntas: 3, peces: 2, huyen: 90 },
  { juntas: 3, peces: 3, huyen: 140 },
];
const MEDUSITAS_POR_CORAZON = 6;
const RADIO_LINTERNA = 260;

class EscenaMedusa extends EscenaNivel {
  constructor() { super('medusa'); }

  create() {
    this.montar({ nivelId: 'medusa', numero: 24, corazones: RONDAS_MEDUSA.length });
    const W = this.W, H = this.H;
    this.ronda = 0; this.atrapadas = 0;
    this.zona = { x0: 110, x1: W - 110, y0: H * 0.32, y1: H * 0.78 };
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    if (!this.textures.exists('pescadito')) {   // el mismo pescadito del Pingüino
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xff9a3a, 1); g.fillEllipse(48, 40, 70, 44); g.fillTriangle(78, 40, 104, 18, 104, 62);
      g.fillStyle(0xffc46b, 1); g.fillEllipse(44, 34, 40, 18);
      g.fillStyle(0x2b1838, 1); g.fillCircle(30, 36, 5);
      g.generateTexture('pescadito', 110, 80); g.destroy();
    }
    this.bichos = [];
    this.luz = { x: W / 2, y: H * 0.55 };

    // la oscuridad (a 1/4 de tamaño, como en la búsqueda)
    this.texOscuro = this.textures.createCanvas('oscuridad_medusa_' + Date.now(), Math.ceil(W / 4), Math.ceil(H / 4));
    this.oscuro = this.add.image(0, 0, this.texOscuro.key).setOrigin(0).setDisplaySize(W, H).setDepth(30);
    this.events.once('shutdown', () => this.textures.remove(this.texOscuro.key));
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(40);
    this.actualizarCuenta();
    // lo de arriba (corazones, botones, título) y Roma quedan por encima de la oscuridad
    this.children.list.forEach((o) => { if (o !== this.oscuro && o.y !== undefined && (o.y < H * 0.25 || o === this.roma.spr) && o.depth < 31) o.setDepth(Math.max(o.depth, 35)); });
    this.globo.cont.setDepth(60);

    this.input.on('pointerdown', (p) => { Sonido.despertar(); this.globo.ocultar(); this.luz = { x: p.x, y: p.y }; this.tocar(p); });
    this.input.on('pointermove', (p) => { if (p.isDown) this.luz = { x: p.x, y: p.y }; });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.dibujarOscuridad();
    this.time.delayedCall(400, () => this.globo.decir('¡Está todo oscuro! Mové el\ndedo para alumbrar y tocá\nlas medusitas pegajosas', 3200));
    this.time.delayedCall(1500, () => this.completar());
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  actualizarCuenta() { this.cuenta.setText('Medusitas: ' + this.atrapadas + ' / ' + MEDUSITAS_POR_CORAZON); }

  completar() {
    if (this.ganado || this.pausa) return;
    const r = RONDAS_MEDUSA[this.ronda];
    while (this.bichos.filter((b) => b.medusa && b.vivo).length < r.juntas) this.nuevoBicho(true);
    while (this.bichos.filter((b) => !b.medusa && b.vivo).length < r.peces) this.nuevoBicho(false);
  }

  nuevoBicho(medusa) {
    const z = this.zona;
    let x, y;
    for (let k = 0; k < 30; k++) {   // lejos de la luz, para que haya que buscarlas
      x = Phaser.Math.Between(z.x0, z.x1); y = Phaser.Math.Between(z.y0, z.y1);
      if (Phaser.Math.Distance.Between(x, y, this.luz.x, this.luz.y) > RADIO_LINTERNA + 120) break;
    }
    const img = medusa
      ? this.add.image(x, y, fotoSquishy(this, 'medusa_chicle')).setOrigin(0.5, 0.7).setScale(0.3)
      : this.add.image(x, y, 'pescadito').setScale(1.3);
    img.setDepth(20).setAlpha(0);
    this.tweens.add({ targets: img, alpha: 1, duration: 400 });
    const ang = Math.random() * Math.PI * 2;
    this.bichos.push({ img, medusa, vivo: true, vx: Math.cos(ang) * 60, vy: Math.sin(ang) * 40, fase: Math.random() * 6 });
  }

  actualizar(dt) {
    this.dibujarOscuridad();
    if (this.ganado) return;
    const r = RONDAS_MEDUSA[this.ronda], z = this.zona;
    for (const b of this.bichos) {
      if (!b.vivo) continue;
      b.fase += dt;
      let vx = b.vx, vy = b.vy + Math.sin(b.fase * 2.2) * 50;
      // en las últimas, las medusitas escapan de la luz
      const d = Phaser.Math.Distance.Between(b.img.x, b.img.y, this.luz.x, this.luz.y);
      if (b.medusa && r.huyen && d < RADIO_LINTERNA) { vx += (b.img.x - this.luz.x) / d * r.huyen; vy += (b.img.y - this.luz.y) / d * r.huyen; }
      b.img.x += vx * dt * dif().vel; b.img.y += vy * dt * dif().vel;
      if (b.img.x < z.x0 || b.img.x > z.x1) { b.vx *= -1; b.img.x = Phaser.Math.Clamp(b.img.x, z.x0, z.x1); }
      if (b.img.y < z.y0 || b.img.y > z.y1) { b.vy *= -1; b.img.y = Phaser.Math.Clamp(b.img.y, z.y0, z.y1); }
      if (!b.medusa) b.img.setFlipX(vx > 0);
      else b.img.setScale(0.3, 0.3 * (1 + Math.sin(b.fase * 4) * 0.06));   // la medusa "late" al nadar
    }
  }

  tocar(p) {
    if (this.ganado || this.pausa) return;
    // sólo se puede tocar lo que está iluminado (la luz va donde está el dedo)
    let mejor = null, d = 110;
    for (const b of this.bichos) { if (!b.vivo) continue; const dd = Phaser.Math.Distance.Between(p.x, p.y, b.img.x, b.img.y); if (dd < d) { d = dd; mejor = b; } }
    if (!mejor) return;
    if (!mejor.medusa) {
      this.fallo('¡Ese es un pececito!\nA las medusitas nomás');
      Sonido.buu(); Vibrar.v([60, 40, 60]);
      mejor.vx = (mejor.img.x - p.x) * 3; mejor.vy = -80;   // se asusta y se va
      this.tweens.add({ targets: mejor.img, angle: { from: -15, to: 15 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => mejor.img.setAngle(0) });
      return;
    }
    mejor.vivo = false;
    Sonido.plop(); Vibrar.toque();
    brillitos(this, mejor.img.x, mejor.img.y, 12, [0xff6fb5, 0xc9a7ff, 0xffffff]);
    // ¡se despega el chicle y se vuelve buena!
    mejor.img.setTexture(fotoSquishy(this, 'medusa_normal'));
    this.tweens.add({ targets: mejor.img, y: mejor.img.y - 300, alpha: 0, duration: 700, ease: 'Quad.In', onComplete: () => mejor.img.destroy() });
    this.atrapadas++;
    this.actualizarCuenta();
    if (this.atrapadas >= MEDUSITAS_POR_CORAZON) { this.corazonLleno(); return; }
    this.time.delayedCall(500, () => this.completar());
  }

  corazonLleno() {
    this.atrapadas = 0;
    const completo = this.llenarCorazon();
    this.pausa = true;
    this.bichos.forEach((b) => { if (b.vivo) { b.vivo = false; this.tweens.add({ targets: b.img, alpha: 0, duration: 300, onComplete: () => b.img.destroy() }); } });
    this.bichos = [];
    if (completo) { this.time.delayedCall(400, () => this.transformar()); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_MEDUSA.length - 1);
    this.actualizarCuenta();
    this.globo.decir(['¡Muy bien! Ahora hay\nmás pececitos', '¡Ojo! Ahora se\nescapan de la luz', '¡La última!'][Math.min(this.aciertos - 1, 2)], 2000);
    this.time.delayedCall(1800, () => { this.pausa = false; this.completar(); });
  }

  dibujarOscuridad() {
    const ctx = this.texOscuro.getContext(), R = 4;
    const w = this.texOscuro.width, h = this.texOscuro.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(2,6,20,0.95)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-out';
    const lx = this.luz.x / R, ly = this.luz.y / R, r = RADIO_LINTERNA / R;
    const gr = ctx.createRadialGradient(lx, ly, r * 0.2, lx, ly, r);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
    // las medusitas brillan apenitas en la oscuridad (una pista)
    for (const b of this.bichos) {
      if (!b.vivo || !b.medusa) continue;
      const g2 = ctx.createRadialGradient(b.img.x / R, b.img.y / R, 0, b.img.x / R, b.img.y / R, 14);
      g2.addColorStop(0, 'rgba(0,0,0,' + (0.25 + 0.15 * Math.sin(b.fase * 3)) + ')'); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(b.img.x / R, b.img.y / R, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    this.texOscuro.refresh();
  }

  transformar() {
    this.tweens.add({ targets: this.oscuro, alpha: 0, duration: 600 });
    this.cuenta.setVisible(false);
    this.squishy = new Squishy(this, this.W / 2, this.H * 0.66, 'medusa_chicle', 0.2);
    this.squishy.habilitado = false;
    this.squishy.img.setDepth(45);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1 });
  }
}
