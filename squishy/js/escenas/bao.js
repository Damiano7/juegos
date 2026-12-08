// =====================================================================
// NIVEL 1 · BAO FANTASMA · "Apretón justo"
// Mantener apretado: sube la barra de presión. Hay que SOLTAR cuando la
// barra está en la zona verde. Si se suelta antes: muy flojito. Si se
// pasa de arriba: el fantasma se escapa y aparece en otro lado.
// Cada acierto llena un corazón; con 5 se desembruja.
// Se pone más difícil: barra más rápida, zona más chica, y después el
// fantasma se mueve, se vuelve invisible un ratito, y al final hasta la
// zona verde se mueve. 8 corazones.
// =====================================================================

// Una fila por corazón: segundos que tarda la barra en llenarse, tamaño de la
// zona verde (0 a 1), si el fantasma se mueve, y si se vuelve invisible.
const RONDAS_BAO = [
  { llenado: 1.7, zona: 0.24, mueve: 0, invisible: false },
  { llenado: 1.45, zona: 0.2, mueve: 0, invisible: false },
  { llenado: 1.25, zona: 0.17, mueve: 1, invisible: false },
  { llenado: 1.1, zona: 0.15, mueve: 1.3, invisible: true },
  { llenado: 1.05, zona: 0.14, mueve: 1.4, invisible: true },
  { llenado: 1.3, zona: 0.18, mueve: 0, invisible: false, zonaMueve: 0.7 },
  { llenado: 1.2, zona: 0.16, mueve: 1, invisible: false, zonaMueve: 0.9 },
  { llenado: 1.1, zona: 0.15, mueve: 1.3, invisible: true, zonaMueve: 1.1 },
];
// zonaMueve: la zona verde sube y baja mientras apretás (vueltas por segundo)

class EscenaBao extends EscenaNivel {
  constructor() { super('bao'); }

  create() {
    this.montar({ nivelId: 'bao', numero: 1, corazones: 8 });
    this.ronda = 0;
    const W = this.W, H = this.H;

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

    this.time.delayedCall(400, () => this.globo.decir('Mantené apretado y soltá\ncuando la barra esté en lo verde'));

    this.prepararRonda();
    const alActualizar = () => this.actualizar();
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
  }

  // ---------- Rondas ----------
  prepararRonda() {
    const r = RONDAS_BAO[this.ronda];
    // la zona verde aparece en un lugar distinto cada vez (nunca muy abajo)
    const tam = Math.min(0.35, r.zona * dif().tiempo);   // dificultad: zona verde más grande o más chica
    const desde = Phaser.Math.FloatBetween(0.42, 0.9 - tam);
    this.zona = { desde, hasta: desde + tam };
    this.tamZona = tam; this.tZona = 0;
    this.presion = 0;
    this.dibujarBarra();

    // Movimiento de lado a lado
    if (this.mueveTween) { this.mueveTween.stop(); this.mueveTween = null; }
    if (r.mueve) {
      const img = this.squishy.img;
      img.x = this.W * 0.3;
      this.mueveTween = this.tweens.add({ targets: img, x: this.W * 0.6, duration: 1700 / (r.mueve * dif().vel), yoyo: true, repeat: -1, ease: 'Sine.InOut' });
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
    const r = RONDAS_BAO[this.ronda];
    if (r.zonaMueve) {
      // la zona verde sube y baja entre 0.35 y 0.95
      this.tZona += this.game.loop.delta / 1000;
      const medio = 0.65 + Math.sin(this.tZona * Math.PI * 2 * r.zonaMueve * 0.5 * dif().vel) * (0.3 - this.tamZona / 2);
      this.zona = { desde: medio - this.tamZona / 2, hasta: medio + this.tamZona / 2 };
    }
    if (s.mientrasApreto) {
      this.presion = (performance.now() - s.tInicio) / 1000 / (RONDAS_BAO[this.ronda].llenado * dif().tiempo);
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
    const p = this.escapando ? 1 : Math.min(1, (performance.now() - s.tInicio) / 1000 / (RONDAS_BAO[this.ronda].llenado * dif().tiempo));
    this.presion = p;
    this.dibujarBarra();
    if (this.escapando) { this.escapando = false; this.seEscapo(); return; }
    Sonido.soltar(); Vibrar.soltar();
    if (p >= this.zona.desde && p <= this.zona.hasta) this.acierto();
    else this.muyFlojito();
  }

  acierto() {
    this.ronda++;
    const completo = this.llenarCorazon();
    brillitos(this, this.barra.x, this.barra.y0 - (this.zona.desde + this.zona.hasta) / 2 * (this.barra.y0 - this.barra.y1), 10, [0x7dff9a, 0xffffff]);
    if (completo) { this.transformar(); return; }
    const frases = ['¡Justo!', '¡Perfecto!', '¡Ahora se mueve!\n¡Atrapalo!', '¡Cuidado, se vuelve\ninvisible!', '¡Muy bien!', '¡Ojo! Ahora la zona\nverde también se mueve', '¡Genial!', '¡El último!\n¡Todo junto!'];
    this.globo.decir(frases[this.ronda - 1], 1900);
    if (this.ronda === 5) this.roma.sorprenderse();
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
    if (this.mueveTween) this.mueveTween.stop();
    if (this.invisibleEv) this.invisibleEv.remove();
    this.gBarra.setVisible(false);
    this.etiquetaBarra.setVisible(false);
    this.ganar(this.squishy, { x: this.W / 2, y: this.baseY, escala: 1.15 });
  }
}
