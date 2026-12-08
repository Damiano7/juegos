// =====================================================================
// NIVEL 25 · NUBECITA · "Flechas" (fusión memoria + deslizar)
// La Nubecita pegajosa muestra flechas, una por una. Después hay que
// deslizar el dedo para el mismo lado, en el mismo orden.
// Cada vez son más flechas y más rápidas. En las últimas, algunas flechas
// son al revés (rojas): ¡hay que deslizar para el lado contrario!
// =====================================================================
const RONDAS_NUBE = [
  { largo: 3, ms: 900, reves: 0 },
  { largo: 4, ms: 800, reves: 0 },
  { largo: 5, ms: 720, reves: 0 },
  { largo: 4, ms: 760, reves: 1 },
  { largo: 6, ms: 680, reves: 1 },
];
const NOMBRE_DIR = ['arriba', 'la derecha', 'abajo', 'la izquierda'];

class EscenaNube extends EscenaNivel {
  constructor() { super('nube'); }

  create() {
    this.montar({ nivelId: 'nube', numero: 25 });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W / 2, H * 0.44, 'nube_chicle', 0.6);
    this.squishy.habilitado = false;
    this.base = { x: W / 2, y: H * 0.44 };
    this.flecha = this.add.graphics({ x: W / 2, y: H * 0.62 }).setDepth(20).setAlpha(0);
    this.puntitos = this.add.container(W / 2, H * 0.27).setDepth(20);

    let inicio = null;
    this.input.on('pointerdown', (p) => { Sonido.despertar(); inicio = { x: p.x, y: p.y }; });
    this.input.on('pointerup', (p) => {
      if (!inicio) return;
      const dx = p.x - inicio.x, dy = p.y - inicio.y;
      inicio = null;
      if (Math.hypot(dx, dy) < 70) return;   // fue un toque, no un deslizamiento
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
      this.deslizar(dir);
    });
    this.time.delayedCall(400, () => this.globo.decir('¡Mirá las flechas y después\ndeslizá el dedo para\nel mismo lado!', 3000));
    this.time.delayedCall(3200, () => this.mostrar(true));
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  mostrar(nueva) {
    const r = RONDAS_NUBE[this.ronda];
    const ms = r.ms * dif().tiempo;
    if (nueva) {
      this.secuencia = [];
      for (let k = 0; k < r.largo; k++) {
        let d;
        do { d = Phaser.Math.Between(0, 3); } while (d === this.secuencia[k - 1]?.d && Math.random() < 0.6);
        // en las últimas rondas, una flecha al revés
        this.secuencia.push({ d, reves: false });
      }
      if (r.reves) Phaser.Utils.Array.GetRandom(this.secuencia.slice(1)).reves = true;
    }
    this.escuchando = false;
    this.paso = 0;
    this.dibujarPuntitos();
    this.globo.ocultar();
    this.squishy.sacudir(0.5); Sonido.buu();
    this.secuencia.forEach((f, k) => this.time.delayedCall(500 + k * ms, () => {
      this.dibujarFlecha(f.d, f.reves ? 0xff5a7a : 0xffffff);
      this.flecha.setScale(0.4).setAlpha(1);
      this.tweens.add({ targets: this.flecha, scale: 1, duration: 200, ease: 'Back.Out' });
      this.tweens.add({ targets: this.flecha, alpha: 0, duration: 150, delay: ms * 0.7 });
      Sonido.tono({ tipo: 'triangle', de: [784, 988, 659, 523][f.d], dur: 0.18, vol: 0.18 });
      // la nube se inclina para ese lado
      const dx = [0, 1, 0, -1][f.d] * 50, dy = [-1, 0, 1, 0][f.d] * 40;
      this.tweens.add({ targets: this.squishy.img, x: this.base.x + dx, y: this.base.y + dy, duration: 160, yoyo: true });
    }));
    this.time.delayedCall(500 + this.secuencia.length * ms + 200, () => {
      this.escuchando = true;
      this.globo.decir(this.secuencia.some((f) => f.reves) ? '¡Ahora vos! Ojo: la\nflecha ROJA es al revés' : '¡Ahora vos!', 1800);
    });
  }

  // flecha grande, dibujada (apunta a la derecha y se gira)
  dibujarFlecha(d, color) {
    const g = this.flecha;
    g.clear(); g.setAngle([-90, 0, 90, 180][d]);
    const forma = [{ x: -130, y: -45 }, { x: 20, y: -45 }, { x: 20, y: -110 }, { x: 140, y: 0 }, { x: 20, y: 110 }, { x: 20, y: 45 }, { x: -130, y: 45 }];
    g.fillStyle(0x2a0f4f, 0.5); g.fillPoints(forma.map((p) => ({ x: p.x + 8, y: p.y + 10 })), true);
    g.fillStyle(color, 1); g.fillPoints(forma, true);
    g.lineStyle(10, 0x2b1838, 1); g.strokePoints(forma, true);
  }

  dibujarPuntitos() {
    this.puntitos.removeAll(true);
    const n = this.secuencia.length;
    for (let k = 0; k < n; k++) this.puntitos.add(this.add.circle((k - (n - 1) / 2) * 60, 0, 18, k < this.paso ? 0xffe14d : 0xffffff, k < this.paso ? 1 : 0.35));
  }

  deslizar(dir) {
    if (!this.escuchando || this.ganado) return;
    this.globo.ocultar();
    const f = this.secuencia[this.paso];
    const quiero = f.reves ? (f.d + 2) % 4 : f.d;
    // la nube se mueve para donde deslizaste
    const dx = [0, 1, 0, -1][dir] * 60, dy = [-1, 0, 1, 0][dir] * 50;
    this.tweens.add({ targets: this.squishy.img, x: this.base.x + dx, y: this.base.y + dy, duration: 140, yoyo: true });
    if (dir !== quiero) {
      this.escuchando = false;
      this.fallo(f.reves ? '¡Era al revés!\nTe las muestro de nuevo' : '¡Esa no era!\nTe las muestro de nuevo');
      Sonido.risaMalvada(); Vibrar.v([80, 50, 80]);
      this.time.delayedCall(1800, () => this.mostrar(false));
      return;
    }
    Sonido.tono({ tipo: 'triangle', de: [784, 988, 659, 523][f.d], dur: 0.12, vol: 0.18 }); Vibrar.toque();
    this.paso++;
    this.dibujarPuntitos();
    if (this.paso >= this.secuencia.length) this.rondaLista();
  }

  rondaLista() {
    this.escuchando = false;
    this.ronda++;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.puntitos.removeAll(true); this.transformar(); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Muy bien!', '¡Qué memoria!', '¡Perfecto!']), 1300);
    this.time.delayedCall(1500, () => this.mostrar(true));
  }

  transformar() {
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1 });
  }
}
