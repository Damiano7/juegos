// =====================================================================
// FINAL: ¡Rescataste a todos! Foto de grupo con todos los squishies,
// Calabazón ya bueno y Roma en el medio. Dedicatoria para Roma.
// =====================================================================
class EscenaFinal extends Phaser.Scene {
  constructor() { super('final'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    fondoNoche(this, { imagen: this.textures.exists('fondo_final') ? 'final' : 'titulo', luna: [0.84, 0.1] });
    Musica.tocar('titulo');

    const titulo = this.add.text(W / 2, H * 0.1, '¡Rescataste\na todos!', estiloTexto(110, COLORES.amarillo, '#5a1f00', { lineSpacing: -16 })).setOrigin(0.5).setScale(0);
    this.tweens.add({ targets: titulo, scale: 1, duration: 600, ease: 'Back.Out' });

    // ----- El grupo -----
    this.integrantes = [];
    const cala = this.agregar('calabazon_bueno', W / 2, H * 0.6, 0.62, 0);
    const atras = [['bao_normal', 0.13], ['dumpling_normal', 0.31], ['manteca_normal', 0.69], ['gatito_normal', 0.87]];
    const adelante = [['murcielago_normal', 0.14], ['gelatina_normal', 0.33], ['arana_normal', 0.67], ['caramelo_normal', 0.86]];
    atras.forEach(([a, fx], i) => this.agregar(a, W * fx, H * 0.63, 0.32, 300 + i * 150));
    adelante.forEach(([a, fx], i) => this.agregar(a, W * fx, H * 0.79, 0.36, 900 + i * 150));
    this.roma = new Roma(this, W / 2, H * 0.905, 0.6);
    this.roma.spr.setDepth(20);
    this.integrantes.push(cala);

    // Ola de saltitos
    this.time.addEvent({ delay: 1800, loop: true, callback: () => this.ola() });
    // Confeti
    this.confeti = this.time.addEvent({ delay: 500, loop: true, callback: () => brillitos(this, Phaser.Math.Between(80, W - 80), Phaser.Math.Between(H * 0.05, H * 0.35), 10) });

    this.time.delayedCall(2600, () => this.fotoDeGrupo());
    entrarConFundido(this);
    Sonido.festejo();
  }

  agregar(apariencia, x, y, escala, demora) {
    const im = this.add.image(x, y + 400, fotoSquishy(this, apariencia)).setOrigin(...ORIGEN_SQUISHY).setScale(escala).setAlpha(0);
    this.tweens.add({ targets: im, y, alpha: 1, duration: 600, delay: demora, ease: 'Back.Out', onStart: () => Sonido.plop() });
    im.yBase = y;
    this.integrantes.push(im);
    return im;
  }

  ola() {
    this.integrantes.forEach((im, i) => {
      if (this.tweens.isTweening(im)) return;
      this.tweens.add({ targets: im, y: im.yBase - 50, duration: 180, yoyo: true, delay: i * 70, ease: 'Quad.Out' });
    });
  }

  fotoDeGrupo() {
    const W = this.W, H = this.H;
    const aviso = this.add.text(W / 2, H * 0.3, '¡Foto de grupo!', estiloTexto(80, '#ffffff')).setOrigin(0.5).setDepth(40);
    let n = 3;
    const cuenta = this.add.text(W / 2, H * 0.4, '3', estiloTexto(160, COLORES.rosa)).setOrigin(0.5).setDepth(40);
    Sonido.boton();
    this.time.addEvent({
      delay: 700, repeat: 2, callback: () => {
        n--;
        if (n > 0) { cuenta.setText(String(n)); Sonido.boton(); this.tweens.add({ targets: cuenta, scale: { from: 1.4, to: 1 }, duration: 250 }); return; }
        // ¡clic!
        aviso.destroy(); cuenta.destroy();
        destello(this, 600);
        Sonido.tono({ tipo: 'square', de: 1800, a: 600, dur: 0.08, vol: 0.12 }); Sonido.ruido({ dur: 0.12, vol: 0.2, filtro: 3000 });
        Vibrar.v(60);
        this.roma.festejar(3);
        this.marco();
      },
    });
  }

  marco() {
    const W = this.W, H = this.H;
    // marco de foto instantánea alrededor del grupo
    const g = this.add.graphics().setDepth(30);
    const x0 = W * 0.03, y0 = H * 0.36, w = W * 0.94, h = H * 0.56;
    g.lineStyle(26, 0xffffff, 1); g.strokeRoundedRect(x0, y0, w, h, 18);
    g.fillStyle(0xffffff, 1); g.fillRect(x0 - 13, y0 + h - 10, w + 26, 110);
    this.add.text(W / 2, y0 + h + 44, 'Roma y sus squishies', estiloTexto(54, COLORES.tinta, '#ffffff', { strokeThickness: 0, shadow: {} })).setOrigin(0.5).setDepth(31);
    g.setAlpha(0); this.tweens.add({ targets: g, alpha: 1, duration: 500 });

    this.time.delayedCall(1800, () => {
      this.add.text(W / 2, H * 0.26, '¡Gracias por jugar, Roma!', estiloTexto(64, '#ffffff')).setOrigin(0.5).setDepth(31);
      this.add.text(W / 2, H * 0.31, 'Hecho con mucho amor para vos', estiloTexto(40, '#ffd3ea')).setOrigin(0.5).setDepth(31);
      boton(this, W * 0.3, H * 0.205 + 10, 'Inicio', () => irAEscena(this, 'titulo'), { ancho: 380, alto: 120, tam: 56, color: 0x9be7ff, borde: 0x2d6f9c }).setDepth(41);
      boton(this, W * 0.72, H * 0.205 + 10, 'Mi estante', () => irAEscena(this, 'estante'), { ancho: 420, alto: 120, tam: 56 }).setDepth(41);
    });
  }
}
