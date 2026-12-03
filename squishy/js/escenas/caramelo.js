// =====================================================================
// NIVEL 8 · FANTASMITA DE CARAMELO · "Gomera de golosinas"
// Tirar caramelos mágicos con la gomera para pegarle al fantasmita.
// Primero está quieto, después se mueve cada vez más rápido, y al final
// se pone transparente de a ratos (cuando está transparente, el caramelo
// lo atraviesa: ¡hay que esperar a que se vea!).
// =====================================================================
const RONDAS_CARAMELO = [
  { vel: 0, titila: false },
  { vel: 0.8, titila: false },
  { vel: 1.2, titila: false },
  { vel: 1.4, titila: true },
  { vel: 1.7, titila: true },
];

class EscenaCaramelo extends EscenaNivel {
  constructor() { super('caramelo'); }

  create() {
    this.montar({ nivelId: 'caramelo', numero: 8 });
    this.terminando = false;
    const W = this.W, H = this.H;
    this.ronda = 0; this.fase = 0;
    this.globo.cont.setPosition(W * 0.6, H * 0.62);
    this.squishy = new Squishy(this, W / 2, H * 0.46, 'caramelo_halloween', 0.6);
    this.squishy.habilitado = false;
    this.base = { x: W / 2, y: H * 0.46 };
    this.visible = true;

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

  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 7 ? 2 : 1; }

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
  }

  impacto(p) {
    if (this.ganado || this.terminando || !this.visible) return false;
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
    const frases = ['¡Le diste!', '¡Ahora se mueve!', '¡Más rápido!', '¡Esperá a que se vea\npara tirar!'];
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
    this.squishy.img.setAlpha(1);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 0.9 });
  }
}
