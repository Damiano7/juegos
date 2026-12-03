// =====================================================================
// NIVEL 1 · BAO FANTASMA · "Apretón justo"
// Mantener apretado: sube la barra de presión. Hay que SOLTAR cuando la
// barra está en la zona verde. Si se suelta antes: muy flojito. Si se
// pasa de arriba: el fantasma se escapa y aparece en otro lado.
// Cada acierto llena un corazón; con 5 se desembruja.
// Se pone más difícil: barra más rápida, zona más chica, y después el
// fantasma se mueve y se vuelve invisible un ratito.
// =====================================================================

// Una fila por corazón: segundos que tarda la barra en llenarse, tamaño de la
// zona verde (0 a 1), si el fantasma se mueve, y si se vuelve invisible.
const RONDAS_BAO = [
  { llenado: 1.7, zona: 0.24, mueve: 0, invisible: false },
  { llenado: 1.45, zona: 0.2, mueve: 0, invisible: false },
  { llenado: 1.25, zona: 0.17, mueve: 1, invisible: false },
  { llenado: 1.1, zona: 0.15, mueve: 1.3, invisible: true },
  { llenado: 0.95, zona: 0.13, mueve: 1.6, invisible: true },
];

class EscenaBao extends Phaser.Scene {
  constructor() { super('bao'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.ronda = 0;
    this.fallos = 0;
    this.ganado = false;
    this.ocupado = false;     // durante animaciones no se puede apretar
    fondoNoche(this, { luna: [0.16, 0.33] });

    // ----- Arriba -----
    iconoCasa(this, 90, 90, () => irAEscena(this, 'titulo'));
    iconoSonido(this, W - 90, 90);
    this.add.text(W / 2, H * 0.12, 'Nivel 1\nBao Fantasma', estiloTexto(76, COLORES.amarillo, '#5a1f00', { lineSpacing: -10 })).setOrigin(0.5);
    this.corazones = [];
    const sep = 150, x0 = W / 2 - (sep * (RONDAS_BAO.length - 1)) / 2;
    for (let i = 0; i < RONDAS_BAO.length; i++) {
      this.corazones.push(this.add.image(x0 + i * sep, H * 0.215, 'corazon').setScale(1.1).setTint(0x4a3070));
    }

    // ----- Barra de presión (a la derecha) -----
    this.barra = { x: W - 120, y0: H * 0.72, y1: H * 0.34, ancho: 92 };
    this.gBarra = this.add.graphics().setDepth(5);
    this.zona = { desde: 0.5, hasta: 0.7 };
    this.presion = 0;
    this.etiquetaBarra = this.add.text(this.barra.x, this.barra.y0 + 70, 'fuerza', estiloTexto(40)).setOrigin(0.5);

    // ----- El fantasma -----
    this.baseY = H * 0.66;
    this.squishy = new Squishy(this, W * 0.45, this.baseY, 'bao_halloween', 1.05);
    this.squishy.alApretar = () => { if (!this.ganado) this.empezoApretar(); else { Sonido.apretar(); Vibrar.apretar(); } };
    this.squishy.alSoltar = () => this.soltado();
    this.flota = this.tweens.add({ targets: this.squishy.img, y: this.baseY - 25, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // ----- Roma ayuda -----
    this.roma = new Roma(this, W * 0.17, H * 0.985, 0.62);
    this.globo = new Globo(this, W * 0.56, H * 0.8, 700, true);
    this.time.delayedCall(400, () => this.globo.decir('Mantené apretado y soltá\ncuando la barra esté en lo verde'));

    this.prepararRonda();
    this.events.on('update', () => this.actualizar());
    entrarConFundido(this);
  }

  // ---------- Rondas ----------
  prepararRonda() {
    const r = RONDAS_BAO[this.ronda];
    // la zona verde aparece en un lugar distinto cada vez (nunca muy abajo)
    const desde = Phaser.Math.FloatBetween(0.42, 0.9 - r.zona);
    this.zona = { desde, hasta: desde + r.zona };
    this.presion = 0;
    this.dibujarBarra();

    // Movimiento de lado a lado
    if (this.mueveTween) { this.mueveTween.stop(); this.mueveTween = null; }
    if (r.mueve) {
      const img = this.squishy.img;
      img.x = this.W * 0.3;
      this.mueveTween = this.tweens.add({ targets: img, x: this.W * 0.6, duration: 1700 / r.mueve, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    // Se vuelve invisible un ratito, cada tanto
    if (this.invisibleEv) { this.invisibleEv.remove(); this.invisibleEv = null; }
    if (r.invisible) this.invisibleEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => this.desaparecer() });
  }

  desaparecer() {
    const s = this.squishy;
    if (this.ganado || this.ocupado || s.mientrasApreto) return;
    s.habilitado = false;
    Sonido.buu();
    this.tweens.add({
      targets: s.img, alpha: 0.12, duration: 250, yoyo: true, hold: 1100,
      onComplete: () => { if (!this.ocupado && !this.ganado) s.habilitado = true; },
    });
  }

  // ---------- Apretar y soltar ----------
  empezoApretar() {
    Sonido.apretar(); Vibrar.apretar();
    this.globo.ocultar();
  }

  actualizar() {
    const s = this.squishy;
    if (this.ganado || this.ocupado) return;
    if (s.mientrasApreto) {
      this.presion = (performance.now() - s.tInicio) / 1000 / RONDAS_BAO[this.ronda].llenado;
      if (this.presion >= 1) {
        // se pasó: ¡se escapa!
        this.presion = 1;
        this.escapando = true;
        s.terminar();
        return;
      }
      // vibra más fuerte cuando está en lo verde
      if (this.presion >= this.zona.desde && this.presion <= this.zona.hasta && !this.avisoVerde) { this.avisoVerde = true; Vibrar.toque(); }
    } else if (this.presion > 0 && !this.ocupado) {
      this.presion = Math.max(0, this.presion - 0.04);
    }
    this.dibujarBarra();
  }

  soltado() {
    const s = this.squishy;
    this.avisoVerde = false;
    if (this.ganado) { Sonido.soltar(); Vibrar.soltar(); this.mimos(); return; }
    const p = this.escapando ? 1 : Math.min(1, (performance.now() - s.tInicio) / 1000 / RONDAS_BAO[this.ronda].llenado);
    this.presion = p;
    this.dibujarBarra();
    if (this.escapando) { this.escapando = false; this.seEscapo(); return; }
    Sonido.soltar(); Vibrar.soltar();
    if (p >= this.zona.desde && p <= this.zona.hasta) this.acierto();
    else this.muyFlojito();
  }

  acierto() {
    const c = this.corazones[this.ronda++];
    c.clearTint().setTint(0xff7eb6);
    this.tweens.add({ targets: c, scale: { from: 1.8, to: 1.1 }, duration: 380, ease: 'Back.Out' });
    brillitos(this, c.x, c.y, 12);
    brillitos(this, this.barra.x, this.barra.y0 - (this.zona.desde + this.zona.hasta) / 2 * (this.barra.y0 - this.barra.y1), 10, [0x7dff9a, 0xffffff]);
    Sonido.corazon();
    if (this.ronda >= RONDAS_BAO.length) { this.transformar(); return; }
    const frases = ['¡Justo!', '¡Perfecto!', '¡Ahora se mueve!\n¡Atrapalo!', '¡Cuidado, se vuelve\ninvisible!'];
    this.globo.decir(frases[this.ronda - 1], 1900);
    if (this.ronda === 2) this.roma.sorprenderse();
    this.ocupado = true;
    this.time.delayedCall(500, () => { this.ocupado = false; this.prepararRonda(); });
  }

  muyFlojito() {
    this.fallos++;
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Muy flojito!\nAguantá un poco más', '¡Casi! Esperá\na que llegue a lo verde']), 1900);
    this.risita();
    this.ocupado = true;
    this.time.delayedCall(450, () => { this.ocupado = false; this.prepararRonda(); });
  }

  seEscapo() {
    // Se resbala, sale volando y aparece en otro lugar
    this.fallos++;
    this.ocupado = true;
    const s = this.squishy;
    s.habilitado = false;
    Sonido.risaMalvada(); Vibrar.v([120, 60, 120]);
    this.globo.decir('¡Apretaste de más!\nSe te escapó', 1900);
    this.flota.pause();
    if (this.mueveTween) this.mueveTween.pause();
    s.sacudir(1.2);
    this.tweens.add({
      targets: s.img, y: this.baseY - 500, alpha: 0, scale: 0.5, angle: 25, duration: 420, ease: 'Quad.In',
      onComplete: () => {
        s.img.setPosition(Phaser.Math.Between(this.W * 0.3, this.W * 0.6), this.baseY).setAngle(0);
        this.tweens.add({ targets: s.img, alpha: 1, scale: 1.05, duration: 380, ease: 'Back.Out' });
        brillitos(this, s.img.x, s.img.y - 150, 10, [0xc9a7ff, 0x8b3fd0]);
        this.time.delayedCall(420, () => {
          s.habilitado = true; this.ocupado = false;
          this.flota.resume();
          this.prepararRonda();
        });
      },
    });
  }

  risita() {
    Sonido.buu();
    const img = this.squishy.img;
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => img.setAngle(0) });
  }

  // ---------- Barra ----------
  dibujarBarra() {
    const g = this.gBarra, b = this.barra;
    const alto = b.y0 - b.y1, x = b.x - b.ancho / 2;
    g.clear();
    g.fillStyle(0x2a0f4f, 1); g.fillRoundedRect(x - 10, b.y1 - 10, b.ancho + 20, alto + 20, 40);
    g.fillStyle(0x4a3070, 1); g.fillRoundedRect(x, b.y1, b.ancho, alto, 32);
    // zona verde
    const zy1 = b.y0 - this.zona.hasta * alto, zy0 = b.y0 - this.zona.desde * alto;
    g.fillStyle(0x52e07a, 1); g.fillRect(x, zy1, b.ancho, zy0 - zy1);
    g.lineStyle(6, 0xd8ffe2, 1); g.strokeRect(x, zy1, b.ancho, zy0 - zy1);
    // relleno de presión
    if (this.presion > 0) {
      const ph = Math.min(1, this.presion) * alto;
      const enVerde = this.presion >= this.zona.desde && this.presion <= this.zona.hasta;
      g.fillStyle(enVerde ? 0xffffff : 0xff7eb6, 0.85);
      g.fillRoundedRect(x + 14, b.y0 - ph, b.ancho - 28, ph, 18);
      // flechita que marca por dónde va
      g.fillStyle(0xffe14d, 1);
      g.fillTriangle(x - 34, b.y0 - ph - 18, x - 34, b.y0 - ph + 18, x - 6, b.y0 - ph);
    }
  }

  // ---------- Ganar ----------
  transformar() {
    this.ganado = true;
    const s = this.squishy, W = this.W, H = this.H;
    s.habilitado = false;
    this.globo.ocultar();
    this.flota.stop();
    if (this.mueveTween) this.mueveTween.stop();
    if (this.invisibleEv) this.invisibleEv.remove();
    this.gBarra.setVisible(false);
    this.etiquetaBarra.setVisible(false);
    s.img.setAlpha(1);
    this.tweens.add({ targets: s.img, x: W / 2, y: this.baseY, duration: 300 });

    s.sacudir(1.5);
    sacudirPantalla(this, 600, 22);
    this.tweens.add({ targets: s.img, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => s.img.setAngle(0) });
    Sonido.risaMalvada();

    this.time.delayedCall(700, () => {
      destello(this);
      Sonido.magia(); Vibrar.transformar();
      s.cambiarApariencia('bao_normal');
      s.img.setScale(0.2);
      this.tweens.add({ targets: s.img, scale: 1.15, duration: 700, ease: 'Elastic.Out' });
      brillitos(this, s.img.x, s.img.y - 180, 45);
      this.time.delayedCall(250, () => brillitos(this, s.img.x, s.img.y - 180, 30));
    });

    // Estrellas según los errores: 0-1 → 3, 2-4 → 2, más → 1
    const estrellas = this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1;
    this.time.delayedCall(1500, () => {
      Sonido.festejo();
      this.roma.festejar(3);
      this.globo.decir(estrellas === 3 ? '¡Lo salvaste!\n¡Perfecto!' : '¡Lo salvaste!\nVolvió a ser bueno');
      Guardado.rescatar('bao', estrellas);
      s.habilitado = true;
      this.corazones.forEach((c) => this.tweens.add({ targets: c, alpha: 0, duration: 300 }));
      for (let i = 0; i < 3; i++) {
        const e = this.add.image(W / 2 + (i - 1) * 170, H * 0.215, 'chispa').setScale(0).setTint(i < estrellas ? 0xffe14d : 0x4a3070);
        this.tweens.add({ targets: e, scale: 1.9, angle: 360, duration: 600, delay: 300 + i * 220, ease: 'Back.Out', onStart: () => { if (i < estrellas) Sonido.corazon(); } });
      }
    });

    this.time.delayedCall(2600, () => {
      boton(this, W / 2, H * 0.33, 'Otra vez', () => irAEscena(this, 'bao'), { ancho: 440, alto: 130, tam: 64, color: 0x9be7ff, borde: 0x2d6f9c });
    });
  }

  mimos() {
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Qué blandito!', 'Jiji, cosquillas', '¡Gracias, Roma!']), 1600);
    brillitos(this, this.squishy.img.x, this.squishy.img.y - 200, 8, [0xff7eb6, 0xffffff]);
  }
}
