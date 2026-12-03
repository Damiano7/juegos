// =====================================================================
// ESTANTE: el cuarto de Roma. Los squishies rescatados aparecen en el
// estante y se pueden apretar todo lo que quieras.
// (Se muestran como fotos fijas; al tocar uno se vuelve "vivo" mientras
// lo apretás, así no se gasta batería.)
// =====================================================================
class EscenaEstante extends Phaser.Scene {
  constructor() { super('estante'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.vivo = null;

    // ----- El cuarto -----
    const g = this.add.graphics();
    g.fillStyle(0x8a5fb8, 1); g.fillRect(0, 0, W, H);
    g.fillStyle(0x9a6fc8, 1); for (let x = 0; x < W; x += 120) g.fillRect(x, 0, 60, H * 0.8);   // empapelado a rayas
    g.fillStyle(0x7a4a2b, 1); g.fillRect(0, H * 0.8, W, H * 0.2);                                 // piso de madera
    g.fillStyle(0x6a3f24, 1); for (let x = 0; x < W; x += 180) g.fillRect(x, H * 0.8, 6, H * 0.2);
    // ventana con la luna
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(W * 0.62, H * 0.04, 300, 240, 20);
    g.fillStyle(0x1a0b3a, 1); g.fillRect(W * 0.62 + 16, H * 0.04 + 16, 268, 208);
    g.fillStyle(0xfff4c9, 1); g.fillCircle(W * 0.62 + 200, H * 0.04 + 80, 40);
    g.fillStyle(0xffffff, 1); g.fillRect(W * 0.62 + 144, H * 0.04 + 16, 12, 208); g.fillRect(W * 0.62 + 16, H * 0.04 + 114, 268, 12);

    this.add.text(W * 0.32, H * 0.085, 'El estante\nde Roma', estiloTexto(76, COLORES.amarillo, '#5a1f00', { lineSpacing: -10 })).setOrigin(0.5);

    // ----- Estantes: 3 filas de 3 -----
    const filas = [H * 0.36, H * 0.53, H * 0.7];
    const cols = [W * 0.2, W * 0.5, W * 0.8];
    for (const y of filas) {
      g.fillStyle(0x5a3520, 1); g.fillRect(W * 0.04, y + 6, W * 0.92, 34);
      g.fillStyle(0x8a5a3b, 1); g.fillRect(W * 0.04, y, W * 0.92, 22);
    }
    this.lugares = NIVELES.map((n, i) => {
      const x = cols[i % 3], y = filas[Math.floor(i / 3)];
      const rescatado = Guardado.estaRescatado(n.id);
      const escala = n.jefe ? 0.6 : 0.55;
      const img = this.add.image(x, y + 4, fotoSquishy(this, rescatado ? n.buena : 'misterio')).setOrigin(...ORIGEN_SQUISHY).setScale(escala);
      if (!rescatado) img.setAlpha(0.35);
      const nombre = this.add.text(x, y + 50, rescatado ? n.nombre : '¿?', estiloTexto(34, '#ffffff', COLORES.tinta, { wordWrap: { width: 300 } })).setOrigin(0.5, 0);
      return { n, x, y: y + 4, escala, img, rescatado, nombre };
    });

    // ----- Roma -----
    this.roma = new Roma(this, W * 0.16, H * 0.99, 0.55);
    this.globo = new Globo(this, W * 0.58, H * 0.83, 700, true);
    const cuantos = this.lugares.filter((l) => l.rescatado).length;
    this.time.delayedCall(450, () => this.globo.decir(cuantos ? '¡Apretalos todo\nlo que quieras!' : 'Todavía no rescataste\na ningún squishy', 2800));

    iconoCasa(this, 90, 90, () => irAEscena(this, 'mapa'));
    iconoSonido(this, 90, 240);

    this.input.on('pointerdown', (p) => this.tocar(p));
    entrarConFundido(this);
  }

  tocar(p) {
    Sonido.despertar();
    const l = this.lugares.find((q) => Math.abs(p.x - q.x) < 160 && p.y < q.y + 30 && p.y > q.y - 260);
    if (!l) return;
    if (!l.rescatado) {
      Sonido.buu();
      this.globo.decir('Este todavía está\nembrujado. ¡Rescatalo!', 1800);
      this.tweens.add({ targets: l.img, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => l.img.setAngle(0) });
      return;
    }
    // Si ya está vivo, él mismo se encarga del apretón
    if (this.vivo && this.vivo.l === l) {
      if (this._volver) this._volver.remove();
      if (!this.vivo.s.mientrasApreto) this.vivo.s.empezar(p);
      return;
    }
    // Se vuelve "vivo" para apretarlo
    this.terminarVivo(true);
    const s = new Squishy(this, l.x, l.y, l.n.buena, l.escala);
    s.alApretar = () => { Sonido.apretar(); Vibrar.apretar(); };
    s.alSoltar = () => {
      Sonido.soltar(); Vibrar.soltar();
      brillitos(this, l.x, l.y - 120, 6, [0xff7eb6, 0xffffff]);
      if (this._volver) this._volver.remove();
      this._volver = this.time.delayedCall(1600, () => this.terminarVivo());
    };
    l.img.setVisible(false);
    this.vivo = { s, l };
    s.empezar(p);
  }

  terminarVivo(forzar = false) {
    if (!this.vivo) return;
    if (this.vivo.s.mientrasApreto && !forzar) return;
    this.vivo.l.img.setVisible(true);
    this.vivo.s.destruir();
    this.vivo = null;
  }
}
