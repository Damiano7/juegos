// =====================================================================
// NIVEL 8 · FANTASMITA DE CARAMELO · "Gomera de golosinas"
// Tirar caramelos mágicos con la gomera para pegarle al fantasmita.
// Primero está quieto, después se mueve cada vez más rápido, y al final
// se pone transparente de a ratos (cuando está transparente, el caramelo
// lo atraviesa: ¡hay que esperar a que se vea!). En las últimas 3 aparecen
// fantasmitas de mentira (grises, con un signo de pregunta) que se cruzan: si le
// pegás a uno de esos, se pierde el caramelo.
// =====================================================================
const RONDAS_CARAMELO = [
  { vel: 0, titila: false },
  { vel: 0.8, titila: false },
  { vel: 1.2, titila: false },
  { vel: 1.4, titila: true },
  { vel: 1.7, titila: true },
  { vel: 1.2, titila: false, senuelos: 2 },
  { vel: 1.4, titila: false, senuelos: 2 },
  { vel: 1.5, titila: true, senuelos: 3 },
];

class EscenaCaramelo extends EscenaNivel {
  constructor() { super('caramelo'); }

  create() {
    this.montar({ nivelId: 'caramelo', numero: 8, corazones: 8 });
    this.terminando = false;
    const W = this.W, H = this.H;
    this.ronda = 0; this.fase = 0;
    this.globo.cont.setPosition(W * 0.6, H * 0.62);
    this.squishy = new Squishy(this, W / 2, H * 0.46, 'caramelo_halloween', 0.6);
    this.squishy.habilitado = false;
    this.base = { x: W / 2, y: H * 0.46 };
    this.visible = true;
    this.senuelos = [];

    this.gomera = new Gomera(this, W / 2, H * 0.8, {
      guia: 6,
      alImpactar: (p) => this.impacto(p),
      alPerder: () => this.errado(),
    });
    const alActualizar = (_t, dt) => this.mover(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(450, () => this.globo.decir('Tirá el caramelo para atrás,\napuntá y soltá para\npegarle al fantasmita', 3200));
  }

  estrellas() { return this.fallos <= 4 ? 3 : this.fallos <= 9 ? 2 : 1; }

  centro() {
    const img = this.squishy.img;
    return { x: img.x, y: img.y + this.squishy.centro.y * img.scaleY };
  }

  mover(dt) {
    if (this.ganado || this.terminando) return;
    const r = RONDAS_CARAMELO[Math.min(this.ronda, RONDAS_CARAMELO.length - 1)], img = this.squishy.img;
    this.fase += dt * r.vel * dif().vel;
    img.x = this.base.x + Math.sin(this.fase * 1.3) * this.W * 0.3 * Math.min(1, r.vel);
    img.y = this.base.y + Math.sin(this.fase * 2.1 + 1) * 70 * Math.min(1, r.vel) + Math.sin(this.time.now / 500) * 12;
    // se pone transparente de a ratos
    if (r.titila) {
      const ciclo = (this.time.now / 1000) % 2.6;
      const antes = this.visible;
      this.visible = ciclo < 1.7;
      img.setAlpha(this.visible ? 1 : 0.22);
      if (antes && !this.visible) Sonido.buu();
    } else { this.visible = true; img.setAlpha(1); }
    // fantasmitas de mentira
    while (this.senuelos.length < (r.senuelos || 0)) this.nuevoSenuelo();
    for (const f of this.senuelos) {
      f.t += dt * f.vel * dif().vel;
      f.img.x = this.W / 2 + Math.sin(f.t + f.fase) * this.W * 0.36;
      f.img.y = this.base.y + f.dy + Math.sin(f.t * 1.7 + f.fase) * 90;
    }
  }

  nuevoSenuelo() {
    const k = this.senuelos.length;
    const img = this.add.image(-200, this.base.y, fotoSquishy(this, 'senuelo')).setOrigin(...ORIGEN_SQUISHY).setScale(0.42).setDepth(6).setAlpha(0);
    this.tweens.add({ targets: img, alpha: 0.9, duration: 500 });
    this.senuelos.push({ img, t: 0, fase: k * 2.1 + 1, vel: 0.9 + k * 0.25, dy: [-150, 140, -20][k] || 0 });
    if (k === 0) { this.globo.decir('¡Fantasmas de mentira!\nNo les pegues a\nlos grises con ?', 2600); this.roma.sorprenderse(); }
  }

  impacto(p) {
    if (this.ganado || this.terminando) return false;
    // ¿le pegó a uno de mentira?
    for (const f of this.senuelos) {
      if (Phaser.Math.Distance.Between(p.img.x, p.img.y, f.img.x, f.img.y - 70) < 80) {
        brillitos(this, p.img.x, p.img.y, 8, [0x999999, 0xffffff]);
        this.tweens.add({ targets: f.img, angle: { from: -15, to: 15 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => f.img.setAngle(0) });
        this.fallo('¡Ese era de mentira!');
        Sonido.buu(); Vibrar.v([60, 40, 60]);
        return true;
      }
    }
    if (!this.visible) return false;
    const c = this.centro();
    if (Phaser.Math.Distance.Between(p.img.x, p.img.y, c.x, c.y) > 120) return false;
    // ¡le pegó!
    brillitos(this, p.img.x, p.img.y, 16, [0xff7eb6, 0x7fd3ee, 0xffffff]);
    this.squishy.sacudir(1.2);
    Sonido.soltar(); Vibrar.soltar();
    this.tweens.add({ targets: this.squishy.img, angle: { from: -12, to: 12 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => this.squishy.img.setAngle(0) });
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.terminando = true; this.time.delayedCall(300, () => this.transformar()); return true; }
    const frases = ['¡Le diste!', '¡Ahora se mueve!', '¡Más rápido!', '¡Esperá a que se vea\npara tirar!', '¡Uy! ¿Y esos?', '¡Bien! Al de verdad', '¡Genial!', '¡El último!'];
    this.globo.decir(frases[Math.min(this.ronda - 1, frases.length - 1)], 1800);
    return true;
  }

  errado() {
    if (this.ganado || this.terminando) return;
    this.fallo(Phaser.Utils.Array.GetRandom(['¡Casi!', '¡Uy, por poquito!', '¡Probá de nuevo!']));
    Sonido.risaMalvada();
  }

  transformar() {
    this.gomera.ocultar();
    this.senuelos.forEach((f) => this.tweens.add({ targets: f.img, alpha: 0, duration: 300 }));
    this.squishy.img.setAlpha(1);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 0.9 });
  }
}
