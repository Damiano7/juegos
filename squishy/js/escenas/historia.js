// =====================================================================
// HISTORIA: cuatro viñetas que cuentan de qué se trata, antes de empezar.
// Aparece la primera vez que se toca ¡JUGAR! (y desde Opciones).
// Tocar la pantalla pasa a la siguiente; "Saltar" va directo al mapa.
// =====================================================================
const VINETAS = [
  'En el Pueblo Blandito vivían\nlos squishies más blanditos\ny felices del mundo.',
  'Pero una noche llegó Calabazón,\nun squishy calabaza muy gruñón...\n¡nadie lo apretaba nunca!',
  'Con su baba violeta\nlos embrujó a todos\ny se los llevó lejos.',
  'Pero Roma, la mejor\napretadora de squishies,\n¡los va a rescatar a todos!',
];

class EscenaHistoria extends Phaser.Scene {
  constructor() { super('historia'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.paso = -1;
    fondoNoche(this, { imagen: 'titulo' });
    Musica.tocar('pueblo');
    this.capa = this.add.container(0, 0);
    this.texto = this.add.text(W / 2, H * 0.2, '', estiloTexto(62, '#ffffff', COLORES.tinta, { lineSpacing: 6 })).setOrigin(0.5).setDepth(20);
    this.puntos = [0, 1, 2, 3].map((i) => this.add.circle(W / 2 + (i - 1.5) * 50, H * 0.31, 12, 0xffffff, 0.35).setDepth(20));
    boton(this, W - 170, 90, 'Saltar', () => this.terminar(), { ancho: 260, alto: 100, tam: 46, color: 0x9be7ff, borde: 0x2d6f9c }).setDepth(30);
    this.input.on('pointerdown', (p) => { if (p.y > 180) this.siguiente(); });
    this.aviso = this.add.text(W / 2, H * 0.97, 'Tocá para seguir', estiloTexto(40, '#ffd3ea')).setOrigin(0.5, 1).setDepth(20);
    this.tweens.add({ targets: this.aviso, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    entrarConFundido(this);
    this.time.delayedCall(300, () => this.siguiente());
  }

  siguiente() {
    if (this._cambiando) return;
    this.paso++;
    if (this.paso >= VINETAS.length) { this.terminar(); return; }
    // se borra la viñeta anterior (dibujos y animaciones)
    this.time.removeAllEvents();
    this.capa.removeAll(true);
    this._cambiando = true;
    this.time.delayedCall(400, () => { this._cambiando = false; });
    Sonido.boton();
    this.puntos.forEach((p, i) => p.setFillStyle(0xffffff, i === this.paso ? 1 : 0.35));
    this.texto.setText(VINETAS[this.paso]).setScale(0.8).setAlpha(0);
    this.tweens.add({ targets: this.texto, scale: 1, alpha: 1, duration: 350, ease: 'Back.Out' });
    [this.dibujarPueblo, this.dibujarCalabazon, this.dibujarEmbrujo, this.dibujarRoma][this.paso].call(this);
    if (this.paso === VINETAS.length - 1) this.aviso.setText('Tocá para empezar');
  }

  foto(apariencia, x, y, escala) {
    const im = this.add.image(x, y, fotoSquishy(this, apariencia)).setOrigin(...ORIGEN_SQUISHY).setScale(escala);
    this.capa.add(im);
    return im;
  }

  // 1) los squishies felices saltando
  dibujarPueblo() {
    const W = this.W, H = this.H;
    ['bao_normal', 'dumpling_normal', 'manteca_normal', 'gatito_normal', 'gelatina_normal'].forEach((a, i) => {
      const im = this.foto(a, W * (0.14 + i * 0.18), H * (0.72 + (i % 2) * 0.06), 0.36);
      this.tweens.add({ targets: im, y: im.y - 60, duration: 300, yoyo: true, repeat: -1, delay: i * 120, ease: 'Quad.Out' });
    });
    this.time.addEvent({ delay: 700, loop: true, callback: () => brillitos(this, Phaser.Math.Between(100, W - 100), H * 0.6, 6, [0xff7eb6, 0xffffff, 0xffe14d]) });
  }

  // 2) llega Calabazón, el cielo se oscurece
  dibujarCalabazon() {
    const W = this.W, H = this.H;
    const sombra = this.add.rectangle(0, 0, W, H, 0x1a0b3a, 0).setOrigin(0);
    this.capa.add(sombra);
    this.tweens.add({ targets: sombra, fillAlpha: 0.55, duration: 800 });
    const c = this.foto('calabazon', W / 2, H + 300, 0.85);
    this.tweens.add({ targets: c, y: H * 0.78, duration: 900, ease: 'Back.Out', onComplete: () => { Sonido.risaMalvada(); sacudirPantalla(this, 500, 18); } });
    this.tweens.add({ targets: c, angle: { from: -4, to: 4 }, duration: 600, yoyo: true, repeat: -1 });
  }

  // 3) la baba embruja a los squishies
  dibujarEmbrujo() {
    const W = this.W, H = this.H;
    const pares = [['bao', 0.2], ['dumpling', 0.5], ['manteca', 0.8]];
    pares.forEach(([n, fx], i) => {
      const im = this.foto(n + '_normal', W * fx, H * 0.78, 0.4);
      this.time.delayedCall(600 + i * 500, () => {
        const gota = this.add.circle(W * fx, H * 0.35, 30, 0x8b3fd0).setStrokeStyle(5, 0x4f1a82);
        this.capa.add(gota);
        this.tweens.add({ targets: gota, y: H * 0.68, duration: 400, ease: 'Quad.In', onComplete: () => {
          gota.destroy();
          im.setTexture(fotoSquishy(this, n + '_halloween'));
          brillitos(this, im.x, im.y - 80, 14, [0x8b3fd0, 0xc9a7ff]);
          Sonido.buu();
          this.tweens.add({ targets: im, angle: { from: -8, to: 8 }, duration: 80, yoyo: true, repeat: 3 });
        } });
      });
    });
  }

  // 4) ¡Roma al rescate!
  dibujarRoma() {
    const W = this.W, H = this.H;
    const roma = new Roma(this, W / 2, H * 0.95, 0.85);
    this.capa.add(roma.spr);
    this.time.delayedCall(300, () => { Sonido.festejo(); roma.festejar(3); });
    this.time.addEvent({ delay: 500, loop: true, callback: () => brillitos(this, Phaser.Math.Between(100, W - 100), Phaser.Math.Between(H * 0.4, H * 0.6), 10) });
  }

  terminar() {
    Guardado.cambiar('vioHistoria', true);
    irAEscena(this, 'mapa');
  }
}
