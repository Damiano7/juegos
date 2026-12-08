// =====================================================================
// NIVEL 12 · MALVAVISCO · "Atrapar"
// El Malvavisco pegajoso flota arriba y tira cosas. Roma mueve una taza
// con el dedo (de lado a lado) para atrapar las chispas de chocolate.
// ¡Pero no las bolitas de chicle! Si cae una en la taza, se pega: la taza
// se pone lenta un ratito y se pierden 2 chispas.
// Cada 10 chispas se llena un corazón. Cada vez cae todo más rápido.
// =====================================================================
// caida: px por segundo · cada: segundos entre cosas · chicle: chance de que sea chicle
const RONDAS_MALVAVISCO = [
  { caida: 420, cada: 0.75, chicle: 0.18 },
  { caida: 480, cada: 0.68, chicle: 0.24 },
  { caida: 540, cada: 0.6, chicle: 0.3 },
  { caida: 600, cada: 0.55, chicle: 0.33 },
  { caida: 660, cada: 0.5, chicle: 0.36 },
];
const CHISPAS_POR_CORAZON = 10;

class EscenaMalvavisco extends EscenaNivel {
  constructor() { super('malvavisco'); }

  create() {
    this.montar({ nivelId: 'malvavisco', numero: 12 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.juntadas = 0;
    this.crearTexturas();
    this.globo.cont.setPosition(W * 0.55, H * 0.5);

    // el Malvavisco flota arriba de lado a lado
    this.squishy = new Squishy(this, W / 2, H * 0.43, 'malvavisco_chicle', 0.6);
    this.squishy.habilitado = false;
    this.fase = 0;

    // la taza
    this.tazaY = H * 0.82;
    this.taza = this.add.image(W / 2, this.tazaY, 'taza_chocolate').setDepth(20);
    this.objetivoX = W / 2;
    this.lenta = 0;
    this.cosas = [];
    this.proxima = 2.5;
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5);
    this.actualizarCuenta();

    const mover = (p) => { if (p.isDown || p.wasTouch) this.objetivoX = Phaser.Math.Clamp(p.x, 110, W - 110); };
    this.input.on('pointerdown', (p) => { Sonido.despertar(); this.globo.ocultar(); mover(p); });
    this.input.on('pointermove', (p) => { if (p.isDown) mover(p); });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.time.delayedCall(400, () => this.globo.decir('Mové la taza con el dedo.\n¡Atrapá el chocolate y\nesquivá el chicle rosa!', 3000));
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('taza_chocolate')) return;
    let g = this.make.graphics({ x: 0, y: 0 }, false);
    // taza (vista de frente) con chocolate adentro
    g.fillStyle(0x2a0f4f, 0.35); g.fillEllipse(130, 170, 220, 30);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(30, 40, 200, 130, { tl: 0, tr: 0, bl: 60, br: 60 });
    g.lineStyle(18, 0xffffff, 1); g.strokeCircle(232, 95, 30);
    g.fillStyle(0x7fd3ee, 1); g.fillRect(30, 80, 200, 26);
    g.fillStyle(0x5a3216, 1); g.fillEllipse(130, 42, 200, 40);
    g.fillStyle(0x7a4a2b, 1); g.fillEllipse(110, 38, 90, 14);
    g.generateTexture('taza_chocolate', 280, 190); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x3a1f0c, 1); g.fillTriangle(10, 64, 70, 64, 40, 4); g.fillEllipse(40, 62, 64, 26);
    g.fillStyle(0x6b3f1f, 1); g.fillTriangle(16, 58, 64, 58, 40, 10); g.fillEllipse(40, 58, 52, 20);
    g.fillStyle(0xffffff, 0.35); g.fillCircle(32, 38, 5);
    g.generateTexture('chispa_choco', 80, 80); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb8236f, 1); g.fillCircle(42, 42, 38);
    g.fillStyle(0xff6fb5, 1); g.fillCircle(40, 40, 34);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(28, 28, 9);
    g.lineStyle(5, 0xff6fb5, 1); g.lineBetween(42, 76, 48, 84);
    g.generateTexture('bolita_chicle', 90, 90); g.destroy();
  }

  actualizarCuenta() { this.cuenta.setText('Chocolate: ' + this.juntadas + ' / ' + CHISPAS_POR_CORAZON); }

  actualizar(dt) {
    if (this.ganado) return;
    const W = this.W, r = RONDAS_MALVAVISCO[this.ronda];
    // el malvavisco va y viene
    this.fase += dt * (0.7 + this.ronda * 0.12) * dif().vel;
    const s = this.squishy.img;
    s.x = W / 2 + Math.sin(this.fase) * W * 0.32;
    // la taza sigue al dedo (más lenta si está pegajosa)
    this.lenta = Math.max(0, this.lenta - dt);
    const vel = this.lenta > 0 ? 2.2 : 14;
    this.taza.x += (this.objetivoX - this.taza.x) * Math.min(1, vel * dt);
    this.taza.setTint(this.lenta > 0 ? 0xffa8d8 : 0xffffff);
    // tirar cosas
    if (!this.pausa) {
      this.proxima -= dt;
      if (this.proxima <= 0) { this.tirar(); this.proxima = r.cada * dif().tiempo * Phaser.Math.FloatBetween(0.8, 1.25); }
    }
    for (const c of [...this.cosas]) {
      c.vy = Math.min(c.vy + 900 * dt, r.caida * dif().vel);
      c.img.y += c.vy * dt; c.img.x += c.vx * dt; c.img.angle += c.giro * dt;
      // ¿cayó en la taza?
      if (Math.abs(c.img.y - (this.tazaY - 60)) < 34 && Math.abs(c.img.x - this.taza.x) < 105) { this.atrapar(c); continue; }
      if (c.img.y > this.H + 60) { Phaser.Utils.Array.Remove(this.cosas, c); c.img.destroy(); }
    }
  }

  tirar() {
    const r = RONDAS_MALVAVISCO[this.ronda];
    const s = this.squishy.img;
    const chicle = Math.random() < r.chicle;
    const img = this.add.image(s.x + Phaser.Math.Between(-40, 40), s.y - 90, chicle ? 'bolita_chicle' : 'chispa_choco').setDepth(18).setScale(chicle ? 1 : 1.1);
    this.cosas.push({ img, chicle, vy: -Phaser.Math.Between(80, 260), vx: Phaser.Math.Between(-120, 120), giro: Phaser.Math.Between(-200, 200) });
    this.squishy.sacudir(0.25);
    if (chicle) Sonido.tono({ tipo: 'sine', de: 300, a: 200, dur: 0.12, vol: 0.08 });
  }

  atrapar(c) {
    Phaser.Utils.Array.Remove(this.cosas, c);
    c.img.destroy();
    this.tweens.add({ targets: this.taza, scaleY: 0.85, scaleX: 1.1, duration: 80, yoyo: true });
    if (c.chicle) {
      this.lenta = 1.5;
      this.juntadas = Math.max(0, this.juntadas - 2);
      this.actualizarCuenta();
      this.fallo('¡Puaj, chicle!\nLa taza quedó pegajosa');
      Sonido.buu(); Vibrar.v([80, 50, 80]);
      brillitos(this, this.taza.x, this.tazaY - 60, 8, [0xff6fb5, 0xffffff]);
      return;
    }
    this.juntadas++;
    this.actualizarCuenta();
    Sonido.tono({ tipo: 'triangle', de: 700 + this.juntadas * 40, dur: 0.08, vol: 0.15 }); Vibrar.toque();
    brillitos(this, this.taza.x, this.tazaY - 60, 5, [0x7a4a2b, 0xffe14d]);
    if (this.juntadas >= CHISPAS_POR_CORAZON) this.corazonLleno();
  }

  corazonLleno() {
    this.juntadas = 0;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.transformar(); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_MALVAVISCO.length - 1);
    this.actualizarCuenta();
    this.pausa = true;
    this.globo.decir(['¡Bien! Ahora más rápido', '¡Eso! ¡Cuidado con el chicle!', '¡Qué buena atajada!', '¡El último!'][Math.min(this.aciertos - 1, 3)], 1500);
    this.time.delayedCall(1400, () => { this.pausa = false; this.proxima = 0.3; });
  }

  transformar() {
    this.cosas.forEach((c) => c.img.destroy());
    this.cosas = [];
    this.taza.setVisible(false); this.cuenta.setVisible(false);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.95 });
  }
}
