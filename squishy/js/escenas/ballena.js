// =====================================================================
// NIVEL 21 · BALLENA · "Surfear"
// La Ballena pegajosa nada sola por el mar. Tocá la pantalla para que
// salte: así junta las estrellitas que flotan en el aire y esquiva las
// olas grandes y las bolas de chicle. Si choca, pierde una estrellita.
// 6 estrellitas por corazón; cada vez va más rápido.
// =====================================================================
const RONDAS_BALLENA = [
  { vel: 380, olas: 0.35 },
  { vel: 430, olas: 0.45 },
  { vel: 480, olas: 0.5 },
  { vel: 530, olas: 0.55 },
  { vel: 580, olas: 0.6 },
];
const ESTRELLAS_POR_CORAZON = 6;

class EscenaBallena extends EscenaNivel {
  constructor() { super('ballena'); }

  create() {
    this.montar({ nivelId: 'ballena', numero: 21 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.juntadas = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.33);
    this.crearTexturas();
    // la línea del agua del fondo de Gemini
    this.agua = puntoFondo(this, 540, 1285).y;
    if (!this.textures.exists('fondo_nivel_ballena')) this.add.rectangle(0, this.agua, W, H, 0x1d6f9c, 0.8).setOrigin(0);
    this.x = W * 0.3;
    this.squishy = new Squishy(this, this.x, this.agua + 40, 'ballena_chicle', 0.38);
    this.squishy.habilitado = false;
    this.squishy.img.setDepth(10);
    this.y = 0; this.vy = 0; this.enAgua = true; this.inmune = 0;
    this.cosas = [];
    this.proxima = 2.2;
    this.olitas = this.add.graphics().setDepth(12);
    this.fase = 0;
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(30);
    this.actualizarCuenta();

    this.input.on('pointerdown', () => { Sonido.despertar(); this.globo.ocultar(); this.saltar(); });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Tocá para saltar!\nJuntá estrellitas y\nesquivá las olas', 2800));
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('ola_grande')) return;
    let g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x1d7fbf, 1); g.fillTriangle(0, 200, 180, 200, 120, 20); g.fillCircle(110, 60, 50);
    g.fillStyle(0x4fd0ff, 1); g.fillTriangle(20, 200, 160, 200, 112, 40); g.fillCircle(104, 66, 36);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(130, 30, 22); g.fillCircle(152, 48, 16); g.fillCircle(100, 26, 14);
    g.generateTexture('ola_grande', 200, 200); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 50; pts.push({ x: 56 + Math.cos(a) * r, y: 58 + Math.sin(a) * r }); }
    g.fillStyle(0xa07800, 1); g.fillPoints(pts.map((p) => ({ x: p.x + 2, y: p.y + 3 })), true);
    g.fillStyle(0xffe14d, 1); g.fillPoints(pts, true);
    g.fillStyle(0xffffff, 0.7); g.fillCircle(46, 48, 7);
    g.generateTexture('estrellita_mar', 112, 112); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb8236f, 1); g.fillCircle(52, 52, 48);
    g.fillStyle(0xff6fb5, 1); g.fillCircle(50, 50, 43);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(36, 34, 11);
    g.generateTexture('bolita_chicle_mar', 104, 104); g.destroy();
  }

  actualizarCuenta() { this.cuenta.setText('Estrellitas: ' + this.juntadas + ' / ' + ESTRELLAS_POR_CORAZON); }

  saltar() {
    if (this.ganado || this.pausa) return;
    if (this.enAgua) { this.vy = -1550; this.enAgua = false; Sonido.tono({ tipo: 'sine', de: 300, a: 700, dur: 0.18, vol: 0.15 }); this.squishy.sacudir(0.5); }
    else if (!this.dobleUsado) { this.vy = -1200; this.dobleUsado = true; Sonido.tono({ tipo: 'sine', de: 500, a: 900, dur: 0.15, vol: 0.12 }); }   // un saltito más en el aire
  }

  // ---------- Lo que viene nadando ----------
  aparecer() {
    const r = RONDAS_BALLENA[this.ronda], W = this.W;
    const tipo = Math.random() < r.olas ? (Math.random() < 0.3 ? 'chicle' : 'ola') : 'estrella';
    let img, alto;
    if (tipo === 'ola') { img = this.add.image(W + 120, this.agua + 30, 'ola_grande').setOrigin(0.5, 1).setScale(1.1); alto = 150; }
    else if (tipo === 'chicle') { img = this.add.image(W + 120, this.agua - Phaser.Math.Between(260, 420), 'bolita_chicle_mar'); alto = 0; }
    else {
      // estrellitas: a veces en el agua, a veces en el aire (hay que saltar), a veces en fila
      const alturas = [60, 260, 420];
      const h = Phaser.Utils.Array.GetRandom(alturas);
      img = this.add.image(W + 120, this.agua - h, 'estrellita_mar');
      this.tweens.add({ targets: img, angle: 360, duration: 2000, repeat: -1 });
    }
    img.setDepth(11);
    this.cosas.push({ img, tipo });
  }

  actualizar(dt) {
    if (this.ganado) return;
    const r = RONDAS_BALLENA[this.ronda];
    const vel = r.vel * dif().vel;
    // saltar y caer
    if (!this.enAgua) {
      this.vy += 3600 * dt;
      this.y += this.vy * dt;
      if (this.y >= 0) { this.y = 0; this.vy = 0; this.enAgua = true; this.dobleUsado = false; brillitos(this, this.x, this.agua, 6, [0x9fd8f5, 0xffffff]); }
    }
    this.fase += dt;
    const img = this.squishy.img;
    img.y = this.agua + 40 + this.y + (this.enAgua ? Math.sin(this.fase * 4) * 8 : 0);
    img.angle = this.enAgua ? Math.sin(this.fase * 4) * 3 : Phaser.Math.Clamp(this.vy * 0.012, -18, 18);
    this.inmune = Math.max(0, this.inmune - dt);
    img.setAlpha(this.inmune > 0 && Math.floor(this.fase * 10) % 2 ? 0.4 : 1);
    // olitas chiquitas delante
    const g = this.olitas;
    g.clear(); g.fillStyle(0x9fd8f5, 0.5);
    for (let k = 0; k < 9; k++) { const x = ((k * 160 - this.fase * vel) % (this.W + 160) + this.W + 160) % (this.W + 160) - 80; g.fillEllipse(x, this.agua + 50, 110, 16); }
    if (this.pausa) return;
    // lo que viene
    this.proxima -= dt;
    if (this.proxima <= 0) { this.aparecer(); this.proxima = Phaser.Math.FloatBetween(0.85, 1.4) * (430 / vel); }
    const cx = this.x, cy = img.y - 70;
    for (const c of [...this.cosas]) {
      c.img.x -= vel * dt;
      if (c.img.x < -150) { Phaser.Utils.Array.Remove(this.cosas, c); c.img.destroy(); continue; }
      if (c.tipo === 'estrella' && Phaser.Math.Distance.Between(cx, cy, c.img.x, c.img.y) < 110) this.juntar(c);
      else if (c.tipo === 'ola' && this.inmune <= 0 && Math.abs(c.img.x - cx) < 85 && cy + 40 > c.img.y - 150) this.choque(c);
      else if (c.tipo === 'chicle' && this.inmune <= 0 && Phaser.Math.Distance.Between(cx, cy, c.img.x, c.img.y) < 95) this.choque(c);
    }
  }

  juntar(c) {
    Phaser.Utils.Array.Remove(this.cosas, c);
    this.tweens.killTweensOf(c.img);
    this.tweens.add({ targets: c.img, scale: 1.6, alpha: 0, duration: 200, onComplete: () => c.img.destroy() });
    Sonido.tono({ tipo: 'triangle', de: 900 + this.juntadas * 80, dur: 0.1, vol: 0.18 }); Vibrar.toque();
    brillitos(this, c.img.x, c.img.y, 8, [0xffe14d, 0xffffff]);
    this.juntadas++;
    this.actualizarCuenta();
    if (this.juntadas >= ESTRELLAS_POR_CORAZON) this.corazonLleno();
  }

  choque(c) {
    this.inmune = 1.3;
    this.fallo(c.tipo === 'ola' ? '¡Uy, la ola!\nSaltá antes' : '¡Puaj, chicle!');
    this.juntadas = Math.max(0, this.juntadas - 1);
    this.actualizarCuenta();
    Sonido.buu(); Vibrar.v([90, 50, 90]);
    this.squishy.sacudir(1);
    if (c.tipo === 'chicle') { Phaser.Utils.Array.Remove(this.cosas, c); c.img.destroy(); }
  }

  corazonLleno() {
    this.juntadas = 0;
    const completo = this.llenarCorazon();
    if (completo) { this.transformar(); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_BALLENA.length - 1);
    this.actualizarCuenta();
    this.pausa = true;
    this.cosas.forEach((c) => this.tweens.add({ targets: c.img, alpha: 0, duration: 250, onComplete: () => c.img.destroy() }));
    this.cosas = [];
    this.globo.decir(['¡Qué buen salto!', '¡Más rápido!', '¡Tocá dos veces para\nun salto más alto!', '¡El último!'][Math.min(this.aciertos - 1, 3)], 1700);
    this.time.delayedCall(1500, () => { this.pausa = false; this.proxima = 0.6; });
  }

  transformar() {
    this.cosas.forEach((c) => c.img.destroy()); this.cosas = [];
    this.olitas.clear(); this.cuenta.setVisible(false);
    this.squishy.img.setAlpha(1).setAngle(0);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 0.85 });
  }
}
