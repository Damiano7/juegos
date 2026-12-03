// =====================================================================
// BASE DE LOS NIVELES: lo que todos los minijuegos tienen en común.
// Título, corazones, Roma con su globo, botón al mapa, la transformación
// final (Halloween → normal), las estrellas y los botones del final.
// =====================================================================
class EscenaNivel extends Phaser.Scene {

  // opciones: { nivelId, numero, corazones, luna }
  montar({ nivelId, numero, corazones = 5, luna = [0.16, 0.33], titulo = null, oscurecer = 0 }) {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.nivel = nivelPorId(nivelId);
    this.fallos = 0;
    this.aciertos = 0;
    this.ganado = false;
    this.ocupado = false;
    fondoNoche(this, { luna, imagen: 'nivel_' + nivelId });
    if (oscurecer) this.add.rectangle(0, 0, W, H, 0x1a0b3a, oscurecer).setOrigin(0);   // para que el personaje resalte sobre el fondo
    Musica.tocar(this.nivel.zona);

    iconoCasa(this, 90, 90, () => irAEscena(this, 'mapa'));
    iconoSonido(this, W - 90, 90);
    this.add.text(W / 2, H * 0.12, titulo || ('Nivel ' + numero + '\n' + this.nivel.nombre), estiloTexto(76, COLORES.amarillo, '#5a1f00', { lineSpacing: -10 })).setOrigin(0.5);

    this.corazones = [];
    const sep = Math.min(150, (W - 260) / corazones), x0 = W / 2 - (sep * (corazones - 1)) / 2;
    for (let i = 0; i < corazones; i++) {
      this.corazones.push(this.add.image(x0 + i * sep, H * 0.215, 'corazon').setScale(sep / 136).setTint(0x4a3070));
    }

    this.roma = new Roma(this, W * 0.17, H * 0.985, 0.62);
    this.globo = new Globo(this, W * 0.56, H * 0.8, 700, true);
    entrarConFundido(this);
  }

  // Llena el próximo corazón. Devuelve true si se llenaron todos.
  llenarCorazon() {
    const c = this.corazones[this.aciertos++];
    if (c) {
      const esc = c.scaleX;
      c.clearTint().setTint(0xff7eb6);
      this.tweens.add({ targets: c, scale: { from: esc * 1.7, to: esc }, duration: 380, ease: 'Back.Out' });
      brillitos(this, c.x, c.y, 12);
    }
    Sonido.corazon();
    return this.aciertos >= this.corazones.length;
  }

  fallo(frase) {
    this.fallos++;
    if (frase) this.globo.decir(frase, 1900);
  }

  // Estrellas según los errores: 0-1 → 3, 2-4 → 2, más → 1
  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  // La transformación: el squishy tiembla, destello, y vuelve a ser bueno
  ganar(squishy, { x = this.W / 2, y = this.H * 0.66, escala = 1.15 } = {}) {
    this.ganado = true;
    const s = squishy, W = this.W, H = this.H;
    const primeraVez = !Guardado.estaRescatado(this.nivel.id);
    s.habilitado = false;
    this.globo.ocultar();
    this.tweens.killTweensOf(s.img);
    s.img.setAlpha(1);
    this.tweens.add({ targets: s.img, x, y, duration: 300 });

    s.sacudir(1.5);
    sacudirPantalla(this, 600, 22);
    this.tweens.add({ targets: s.img, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => s.img.setAngle(0) });
    Sonido.risaMalvada();

    this.time.delayedCall(700, () => {
      destello(this);
      Sonido.magia(); Vibrar.transformar();
      s.cambiarApariencia(this.nivel.buena);
      s.img.setScale(escala * 0.2);
      this.tweens.add({ targets: s.img, scale: escala, duration: 700, ease: 'Elastic.Out' });
      brillitos(this, s.img.x, s.img.y - 180, 45);
      this.time.delayedCall(250, () => brillitos(this, s.img.x, s.img.y - 180, 30));
    });

    const estrellas = this.estrellas();
    this.time.delayedCall(1500, () => {
      Sonido.festejo();
      this.roma.festejar(3);
      let frase = estrellas === 3 ? '¡Lo salvaste!\n¡Perfecto!' : '¡Lo salvaste!\nVolvió a ser bueno';
      if (primeraVez) frase = '¡Lo salvaste!\nYa está en tu estante';
      this.globo.decir(frase);
      Guardado.rescatar(this.nivel.id, estrellas);
      s.habilitado = true;
      s.alApretar = () => { Sonido.apretar(); Vibrar.apretar(); };
      s.alSoltar = () => { Sonido.soltar(); Vibrar.soltar(); this.mimos(s); };
      this.corazones.forEach((c) => this.tweens.add({ targets: c, alpha: 0, duration: 300 }));
      for (let i = 0; i < 3; i++) {
        const e = this.add.image(W / 2 + (i - 1) * 170, H * 0.215, 'chispa').setScale(0).setTint(i < estrellas ? 0xffe14d : 0x4a3070);
        this.tweens.add({ targets: e, scale: 1.9, angle: 360, duration: 600, delay: 300 + i * 220, ease: 'Back.Out', onStart: () => { if (i < estrellas) Sonido.corazon(); } });
      }
    });

    this.time.delayedCall(2600, () => this.botonesFinales(primeraVez));
  }

  // Botones al ganar (el jefe final los cambia)
  botonesFinales(primeraVez) {
    const W = this.W, H = this.H;
    {
      boton(this, W * 0.3, H * 0.33, 'Otra vez', () => irAEscena(this, this.scene.key), { ancho: 400, alto: 130, tam: 60, color: 0x9be7ff, borde: 0x2d6f9c });
      const b = boton(this, W * 0.72, H * 0.33, 'Al mapa', () => irAEscena(this, 'mapa', { recien: primeraVez ? this.nivel.id : null }), { ancho: 400, alto: 130, tam: 60 });
      this.tweens.add({ targets: b, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }

  // Ya rescatado: se lo puede apretar de mimo
  mimos(s) {
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Qué blandito!', 'Jiji, cosquillas', '¡Gracias, Roma!']), 1600);
    brillitos(this, s.img.x, s.img.y - 200, 8, [0xff7eb6, 0xffffff]);
  }
}
