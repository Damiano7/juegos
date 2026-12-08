// =====================================================================
// NIVEL 4 · GATITO VAMPIRO · "Memoria de colores"
// El gatito ilumina almohadones de colores en un orden. Roma tiene que
// tocarlos en el mismo orden. Cada vez la secuencia es más larga y rápida.
// En dos rondas (la 5 y la última), después de mostrarla, ¡los almohadones se mezclan!
// (importa el color, no el lugar)
// =====================================================================
const RONDAS_GATITO = [
  { largo: 3, ms: 650, mezcla: false },
  { largo: 4, ms: 600, mezcla: false },
  { largo: 5, ms: 540, mezcla: false },
  { largo: 6, ms: 480, mezcla: false },
  { largo: 5, ms: 520, mezcla: true },
  { largo: 7, ms: 460, mezcla: false },
  { largo: 8, ms: 440, mezcla: false },
  { largo: 6, ms: 480, mezcla: true },
];
const COLORES_GATITO = [
  { nombre: 'rosa', color: 0xff7eb6, borde: 0xa33a6a, nota: 523 },
  { nombre: 'celeste', color: 0x7fd3ee, borde: 0x1d6f8f, nota: 659 },
  { nombre: 'verde', color: 0x9be58a, borde: 0x3f8a45, nota: 784 },
  { nombre: 'amarillo', color: 0xffe14d, borde: 0xa07800, nota: 988 },
];

class EscenaGatito extends EscenaNivel {
  constructor() { super('gatito'); }

  create() {
    this.montar({ nivelId: 'gatito', numero: 4, corazones: 8 });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.baseY = H * 0.52;
    this.squishy = new Squishy(this, W / 2, this.baseY, 'gatito_halloween', 0.85);
    this.squishy.habilitado = false;

    // Almohadones en semicírculo debajo del gatito
    const lugares = [[0.2, 0.66], [0.4, 0.72], [0.6, 0.72], [0.8, 0.66]];
    this.almohadones = COLORES_GATITO.map((c, i) => {
      const cont = this.add.container(W * lugares[i][0], H * lugares[i][1]).setDepth(5);
      const g = this.add.graphics();
      cont.add(g);
      const a = { c, cont, g, i, encendido: 0 };
      this.dibujarAlmohadon(a);
      cont.setSize(220, 170).setInteractive({ useHandCursor: true });
      cont.on('pointerdown', () => this.tocarAlmohadon(a));
      return a;
    });

    this.time.delayedCall(500, () => this.globo.decir('¡Mirá qué colores se\nprenden y tocalos\nen el mismo orden!', 2600));
    this.time.delayedCall(3100, () => this.mostrar(true));
  }

  dibujarAlmohadon(a) {
    const g = a.g, luz = a.encendido;
    g.clear();
    g.fillStyle(0x1a0b3a, 0.5); g.fillEllipse(0, 70, 220, 50);
    g.fillStyle(a.c.borde, 1); g.fillRoundedRect(-100, -60, 200, 130, 50);
    g.fillStyle(a.c.color, 0.45 + 0.55 * luz); g.fillRoundedRect(-92, -66, 184, 122, 46);
    g.fillStyle(0xffffff, 0.2 + 0.4 * luz); g.fillEllipse(-30, -40, 90, 28);
    if (luz > 0) { g.lineStyle(10, 0xffffff, 0.8 * luz); g.strokeRoundedRect(-104, -72, 208, 142, 52); }
  }

  prender(a, ms = 380) {
    a.encendido = 1; this.dibujarAlmohadon(a);
    Sonido.tono({ tipo: 'triangle', de: a.c.nota, a: a.c.nota, dur: ms / 1000, vol: 0.2 });
    this.tweens.add({ targets: a.cont, scale: 1.12, duration: 90, yoyo: true });
    this.time.delayedCall(ms, () => { a.encendido = 0; this.dibujarAlmohadon(a); });
  }

  // El gatito muestra la secuencia
  mostrar(nueva) {
    const base = RONDAS_GATITO[this.ronda];
    const r = { ...base, ms: base.ms * dif().tiempo };
    if (nueva) this.secuencia = Array.from({ length: r.largo }, () => Phaser.Math.Between(0, 3));
    this.entrada = [];
    this.escuchando = false;
    this.globo.decir('¡Mirá bien!', 1200);
    this.squishy.sacudir(0.5); Sonido.buu();
    this.secuencia.forEach((i, k) => {
      this.time.delayedCall(900 + k * r.ms, () => { this.prender(this.almohadones[i], r.ms * 0.7); this.squishy.sacudir(0.3); });
    });
    const fin = 900 + this.secuencia.length * r.ms + 200;
    this.time.delayedCall(fin, () => {
      if (r.mezcla) this.mezclar(() => this.empezarAEscuchar());
      else this.empezarAEscuchar();
    });
  }

  empezarAEscuchar() {
    this.escuchando = true;
    this.globo.decir('¡Ahora vos!', 1200);
  }

  // Los almohadones cambian de lugar (para la última ronda)
  mezclar(luego) {
    this.globo.decir('¡Se mezclaron! Acordate\nde los COLORES', 2200);
    Sonido.risaMalvada();
    const posiciones = this.almohadones.map((a) => ({ x: a.cont.x, y: a.cont.y }));
    Phaser.Utils.Array.Shuffle(posiciones);
    this.almohadones.forEach((a, k) => this.tweens.add({ targets: a.cont, x: posiciones[k].x, y: posiciones[k].y, duration: 700, ease: 'Sine.InOut' }));
    this.time.delayedCall(800, luego);
  }

  tocarAlmohadon(a) {
    Sonido.despertar();
    if (!this.escuchando || this.ganado) return;
    this.prender(a, 260);
    Vibrar.toque();
    const k = this.entrada.length;
    if (this.secuencia[k] !== a.i) { this.equivocado(); return; }
    this.entrada.push(a.i);
    if (this.entrada.length === this.secuencia.length) this.acierto();
  }

  acierto() {
    this.escuchando = false;
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.transformar(); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Muy bien!', '¡Qué memoria!', '¡Perfecto!']), 1300);
    this.time.delayedCall(1300, () => this.mostrar(true));
  }

  equivocado() {
    this.escuchando = false;
    this.fallo('¡Uy, ese no era!\nTe la muestro de nuevo');
    Sonido.risaMalvada(); Vibrar.v([80, 50, 80]);
    this.tweens.add({ targets: this.squishy.img, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => this.squishy.img.setAngle(0) });
    // la misma secuencia otra vez (en la ronda que se mezcla, se vuelven a ordenar primero)
    this.time.delayedCall(1800, () => {
      if (RONDAS_GATITO[this.ronda].mezcla) this.reordenar(() => this.mostrar(false));
      else this.mostrar(false);
    });
  }

  reordenar(luego) {
    const W = this.W, H = this.H;
    const lugares = [[0.2, 0.66], [0.4, 0.72], [0.6, 0.72], [0.8, 0.66]];
    this.almohadones.forEach((a) => this.tweens.add({ targets: a.cont, x: W * lugares[a.i][0], y: H * lugares[a.i][1], duration: 500 }));
    this.time.delayedCall(600, luego);
  }

  transformar() {
    this.almohadones.forEach((a) => this.tweens.add({ targets: a.cont, alpha: 0, y: a.cont.y + 100, duration: 400 }));
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1.1 });
  }
}
