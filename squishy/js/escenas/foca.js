// =====================================================================
// NIVEL 17 · FOQUITA · "Malabares"
// La Foquita pegajosa está en su pista de circo y tira pelotas para
// arriba. Hay que tocar cada pelota antes de que toque el piso para que
// vuelva a subir. Cada toque suma; si una pelota se cae, se pierde un
// punto. 8 toques por corazón. ¡Cada vez hay más pelotas!
// =====================================================================
// pelotas: cuántas hay a la vez · grav: qué tan rápido caen
const RONDAS_FOCA = [
  { pelotas: 1, grav: 1450 },
  { pelotas: 2, grav: 1450 },
  { pelotas: 2, grav: 1550 },
  { pelotas: 3, grav: 1500 },
  { pelotas: 3, grav: 1600 },
];
const TOQUES_POR_CORAZON = 8;
const COLORES_PELOTA = [[0xff7eb6, 0xffe14d], [0x7fd3ee, 0xffffff], [0x9be58a, 0xff7eb6], [0xc9a7ff, 0xffe14d]];

class EscenaFoca extends EscenaNivel {
  constructor() { super('foca'); }

  create() {
    this.montar({ nivelId: 'foca', numero: 17 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.toques = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.33);
    this.crearTexturas();
    // la Foquita en el medio de la pista (en el fondo de Gemini, la pista está abajo al centro)
    const pista = puntoFondo(this, 540, 1690);
    this.piso = pista.y - 40;
    this.squishy = new Squishy(this, W / 2, pista.y + 20, 'foca_chicle', 0.55);
    this.squishy.habilitado = false;
    this.pelotas = [];
    this.techo = H * 0.27;
    this.cuenta = this.add.text(W / 2, H * 0.265, '', estiloTexto(46)).setOrigin(0.5).setDepth(30);
    this.actualizarCuenta();

    this.input.on('pointerdown', (p) => this.tocar(p));
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Tocá las pelotas para\nque no se caigan!', 2600));
    this.time.delayedCall(1800, () => this.completarPelotas());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  crearTexturas() {
    COLORES_PELOTA.forEach(([a, b], i) => {
      if (this.textures.exists('pelota_' + i)) return;
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x2a0f4f, 0.3); g.fillCircle(78, 82, 70);
      g.fillStyle(a, 1); g.fillCircle(75, 75, 70);
      g.fillStyle(b, 1); g.slice(75, 75, 70, -0.5, 0.5, false); g.fillPath(); g.slice(75, 75, 70, Math.PI - 0.5, Math.PI + 0.5, false); g.fillPath();
      g.fillStyle(0xffffff, 1); g.fillCircle(75, 75, 14);
      g.fillStyle(0xffffff, 0.5); g.fillEllipse(52, 46, 40, 22);
      g.generateTexture('pelota_' + i, 156, 156); g.destroy();
    });
  }

  actualizarCuenta() { this.cuenta.setText('Toques: ' + this.toques + ' / ' + TOQUES_POR_CORAZON); }

  completarPelotas() {
    // tira las que faltan, de a una (no todas juntas)
    const r = RONDAS_FOCA[this.ronda];
    const faltan = r.pelotas - this.pelotas.filter((b) => !b.cae).length - (this.pendientes || 0);
    for (let k = 0; k < faltan; k++) {
      this.pendientes = (this.pendientes || 0) + 1;
      this.time.delayedCall(k * 700, () => { this.pendientes--; if (!this.ganado && !this.pausa) this.lanzar(); });
    }
  }

  // la Foquita tira una pelota para arriba
  lanzar() {
    const s = this.squishy.img;
    const img = this.add.image(s.x, s.y - 120, 'pelota_' + (this.pelotas.length % COLORES_PELOTA.length)).setDepth(15).setScale(0.9);
    const b = { img, vx: Phaser.Math.Between(-220, 220), vy: -Phaser.Math.Between(1550, 1750), giro: Phaser.Math.Between(-200, 200) };
    this.pelotas.push(b);
    this.squishy.sacudir(0.7);
    Sonido.tono({ tipo: 'sine', de: 300, a: 600, dur: 0.15, vol: 0.12 });
  }

  actualizar(dt) {
    if (this.ganado) return;
    const r = RONDAS_FOCA[this.ronda], W = this.W;
    for (const b of [...this.pelotas]) {
      if (b.cae) continue;
      b.vy += r.grav * dif().vel * dt;
      b.img.x += b.vx * dt; b.img.y += b.vy * dt; b.img.angle += b.giro * dt;
      if (b.img.x < 80) { b.img.x = 80; b.vx = Math.abs(b.vx); }
      if (b.img.x > W - 80) { b.img.x = W - 80; b.vx = -Math.abs(b.vx); }
      if (b.img.y < this.techo) { b.img.y = this.techo; b.vy = Math.abs(b.vy) * 0.3; }
      if (b.img.y > this.piso) this.seCayo(b);
    }
  }

  tocar(p) {
    Sonido.despertar();
    if (this.ganado || this.pausa) return;
    this.globo.ocultar();
    // la pelota más cercana al dedo (generoso: los dedos de 8 años son rápidos)
    let mejor = null, d = 150;
    for (const b of this.pelotas) { if (b.cae) continue; const dd = Phaser.Math.Distance.Between(p.x, p.y, b.img.x, b.img.y); if (dd < d) { d = dd; mejor = b; } }
    if (!mejor) return;
    // sale para arriba, alejándose del dedo de costado
    mejor.vy = -Phaser.Math.Between(1500, 1700);
    mejor.vx = Phaser.Math.Clamp((mejor.img.x - p.x) * 6 + Phaser.Math.Between(-150, 150), -380, 380);
    this.tweens.add({ targets: mejor.img, scale: 1.1, duration: 70, yoyo: true });
    Sonido.tono({ tipo: 'triangle', de: 600 + this.toques * 50, dur: 0.08, vol: 0.18 }); Vibrar.toque();
    brillitos(this, mejor.img.x, mejor.img.y, 5, [0xffe14d, 0xffffff]);
    this.toques++;
    this.actualizarCuenta();
    if (this.toques >= TOQUES_POR_CORAZON) this.corazonLleno();
  }

  seCayo(b) {
    b.cae = true;
    this.fallo(this.fallos % 3 === 0 ? '¡Se cayó una!\nTocalas antes del piso' : null);
    this.toques = Math.max(0, this.toques - 1);
    this.actualizarCuenta();
    Sonido.buu(); Vibrar.v([60, 40, 60]);
    this.tweens.add({ targets: b.img, y: this.piso + 60, scaleY: 0.6, alpha: 0, duration: 300, onComplete: () => { b.img.destroy(); Phaser.Utils.Array.Remove(this.pelotas, b); } });
    // la Foquita tira otra al ratito
    this.time.delayedCall(900, () => { if (!this.ganado && !this.pausa) this.completarPelotas(); });
  }

  corazonLleno() {
    this.toques = 0;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.transformar(); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_FOCA.length - 1);
    this.actualizarCuenta();
    // las pelotas vuelven a la foca y arranca otra vez con más pelotas
    this.pausa = true;
    this.pelotas.forEach((b) => { b.cae = true; this.tweens.add({ targets: b.img, x: this.squishy.img.x, y: this.squishy.img.y - 120, scale: 0, duration: 400, onComplete: () => b.img.destroy() }); });
    this.pelotas = [];
    const r = RONDAS_FOCA[this.ronda];
    this.globo.decir(r.pelotas > RONDAS_FOCA[this.ronda - 1].pelotas ? '¡Ahora con ' + r.pelotas + ' pelotas!' : '¡Muy bien! Más rápido', 1600);
    this.time.delayedCall(1500, () => { this.pausa = false; this.completarPelotas(); });
  }

  transformar() {
    this.pelotas.forEach((b) => this.tweens.add({ targets: b.img, alpha: 0, duration: 300 }));
    this.pelotas = [];
    this.cuenta.setVisible(false);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.95 });
  }
}
