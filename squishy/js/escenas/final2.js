// =====================================================================
// FINAL DE LA TEMPORADA 2: fiesta en las nubes. La Reina Chicle ya es
// buena; foto de grupo con los 29 squishies, Calabazón y Roma.
// =====================================================================
class EscenaFinal2 extends Phaser.Scene {
  constructor() { super('final2'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    fondoNoche(this, { imagen: this.textures.exists('fondo_final2') ? 'final2' : 'titulo', luna: [0.84, 0.1] });
    Musica.tocar('nubes');

    const titulo = this.add.text(W / 2, H * 0.1, '¡Fiesta en\nlas nubes!', estiloTexto(110, COLORES.amarillo, '#5a1f00', { lineSpacing: -16, align: 'center' })).setOrigin(0.5).setScale(0).setDepth(35);
    this.tweens.add({ targets: titulo, scale: 1, duration: 600, ease: 'Back.Out' });
    this.titulo = titulo;

    // ----- El grupo: 4 filas, de atrás (más chicos) para adelante -----
    this.integrantes = [];
    const todos = NIVELES.filter((n) => n.id !== 'calabazon' && n.id !== 'reina').map((n) => n.buena);   // 27
    // la última fila deja un hueco en el medio para Roma
    const filas = [
      { y: 0.5, esc: 0.22, lugares: [0, 1, 2, 3, 4, 5, 6] },
      { y: 0.6, esc: 0.245, lugares: [0, 1, 2, 3, 4, 5, 6] },
      { y: 0.7, esc: 0.27, lugares: [0, 1, 2, 3, 4, 5, 6] },
      { y: 0.81, esc: 0.29, lugares: [0, 1, 2, 4, 5, 6] },
    ];
    let k = 0;
    filas.forEach((f, fi) => {
      for (const i of f.lugares) {
        const a = todos[k++];
        if (!a) return;
        const sep = W * 0.92 / 7;
        const x = W * 0.04 + sep * (i + 0.5);
        this.agregar(a, x, H * f.y, f.esc, 300 + fi * 500 + i * 70);
      }
    });
    // la Reina y Calabazón, más grandes, en el medio de atrás
    this.agregar('reina_buena', W * 0.36, H * 0.42, 0.34, 2400);
    this.agregar('calabazon_bueno', W * 0.64, H * 0.42, 0.34, 2500);
    this.roma = new Roma(this, W / 2, H * 0.9, 0.46);
    this.roma.spr.setDepth(20);

    this.time.addEvent({ delay: 1800, loop: true, callback: () => this.ola() });
    // fuegos artificiales de colores
    this.time.addEvent({ delay: 600, loop: true, callback: () => {
      const x = Phaser.Math.Between(80, W - 80), y = Phaser.Math.Between(H * 0.05, H * 0.3);
      brillitos(this, x, y, 18);
      Sonido.tono({ tipo: 'sine', de: Phaser.Math.Between(700, 1200), a: 300, dur: 0.2, vol: 0.05 });
    } });
    this.time.delayedCall(3600, () => this.fotoDeGrupo());
    entrarConFundido(this);
    Sonido.festejo();
  }

  agregar(apariencia, x, y, escala, demora) {
    const im = this.add.image(x, y + 400, fotoSquishy(this, apariencia)).setOrigin(...ORIGEN_SQUISHY).setScale(escala).setAlpha(0).setDepth(10 + y / 1000);
    this.tweens.add({ targets: im, y, alpha: 1, duration: 600, delay: demora, ease: 'Back.Out', onStart: () => Sonido.plop() });
    im.yBase = y;
    this.integrantes.push(im);
    return im;
  }

  ola() {
    this.integrantes.forEach((im, i) => {
      if (this.tweens.isTweening(im)) return;
      this.tweens.add({ targets: im, y: im.yBase - 40, duration: 180, yoyo: true, delay: (im.x / this.W) * 600, ease: 'Quad.Out' });
    });
  }

  fotoDeGrupo() {
    const W = this.W, H = this.H;
    const aviso = this.add.text(W / 2, H * 0.27, '¡Foto de grupo!', estiloTexto(80, '#ffffff')).setOrigin(0.5).setDepth(40);
    let n = 3;
    const cuenta = this.add.text(W / 2, H * 0.34, '3', estiloTexto(150, COLORES.rosa)).setOrigin(0.5).setDepth(40);
    Sonido.boton();
    this.time.addEvent({
      delay: 700, repeat: 2, callback: () => {
        n--;
        if (n > 0) { cuenta.setText(String(n)); Sonido.boton(); this.tweens.add({ targets: cuenta, scale: { from: 1.4, to: 1 }, duration: 250 }); return; }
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
    const g = this.add.graphics().setDepth(30);
    const x0 = W * 0.03, y0 = H * 0.3, w = W * 0.94, h = H * 0.62;
    g.lineStyle(26, 0xffffff, 1); g.strokeRoundedRect(x0, y0, w, h, 18);
    g.fillStyle(0xffffff, 1); g.fillRect(x0 - 13, y0 + h - 10, w + 26, 110);
    this.add.text(W / 2, y0 + h + 44, 'Roma y sus 29 squishies', estiloTexto(54, COLORES.tinta, '#ffffff', { strokeThickness: 0, shadow: {} })).setOrigin(0.5).setDepth(31);
    g.setAlpha(0); this.tweens.add({ targets: g, alpha: 1, duration: 500 });

    this.time.delayedCall(1800, () => {
      this.tweens.add({ targets: this.titulo, y: H * 0.07, scale: 0.7, duration: 400 });
      this.add.text(W / 2, H * 0.215, '¡Gracias por jugar, Roma!', estiloTexto(64, '#ffffff')).setOrigin(0.5).setDepth(31);
      this.add.text(W / 2, H * 0.258, 'Rescataste a todos. ¡Sos la mejor!', estiloTexto(40, '#ffd3ea')).setOrigin(0.5).setDepth(31);
      boton(this, W * 0.3, H * 0.17, 'Inicio', () => irAEscena(this, 'titulo'), { ancho: 380, alto: 110, tam: 52, color: 0x9be7ff, borde: 0x2d6f9c }).setDepth(41);
      boton(this, W * 0.72, H * 0.17, 'Mi estante', () => irAEscena(this, 'estante', { pagina: 2 }), { ancho: 420, alto: 110, tam: 52 }).setDepth(41);
    });
  }
}
