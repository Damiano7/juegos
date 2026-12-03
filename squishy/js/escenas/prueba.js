// =====================================================================
// ESCENA "prueba" (Fase 0): apretar 5 veces al Bao Fantasma para
// desembrujarlo. Sirve para probar el efecto squishy, la vibración,
// la transformación y el guardado en el celular de Roma.
// =====================================================================
const APRIETES_PARA_GANAR = 5;
const APRIETE_FUERTE = 0.7; // cuánto hay que mantener apretado para que cuente (0 a 1)

class EscenaPrueba extends Phaser.Scene {
  constructor() { super('prueba'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.cuenta = 0;
    this.ganado = false;
    fondoNoche(this);

    // ----- Arriba: título y corazones -----
    iconoCasa(this, 90, 90, () => this.irA('titulo'));
    iconoSonido(this, W - 90, 90);
    this.add.text(W / 2, H * 0.12, '¡Desembrujá\nal Bao Fantasma!', estiloTexto(76, COLORES.amarillo, '#5a1f00', { lineSpacing: -10 })).setOrigin(0.5);
    this.corazones = [];
    const sep = 150, x0 = W / 2 - (sep * (APRIETES_PARA_GANAR - 1)) / 2;
    for (let i = 0; i < APRIETES_PARA_GANAR; i++) {
      const c = this.add.image(x0 + i * sep, H * 0.215, 'corazon').setScale(1.1).setTint(0x4a3070);
      this.corazones.push(c);
    }

    // ----- El squishy -----
    this.squishy = new Squishy(this, W / 2, H * 0.66, 'bao_halloween', 1.15);
    this.squishy.alApretar = () => { Sonido.despertar(); Sonido.apretar(); Vibrar.apretar(); };
    this.squishy.alSoltar = (fuerza) => this.soltado(fuerza);
    // Flota un poquito, como fantasma
    this.flota = this.tweens.add({ targets: this.squishy.img, y: H * 0.64, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // ----- Roma ayuda -----
    this.roma = new Roma(this, W * 0.17, H * 0.985, 0.62);
    this.globo = new Globo(this, W * 0.58, H * 0.8, 680, true);
    this.time.delayedCall(500, () => this.globo.decir('¡Apretalo fuerte\ny después soltalo!'));

    entrarConFundido(this);
  }

  soltado(fuerza) {
    Sonido.soltar(); Vibrar.soltar();
    if (this.ganado) { this.mimos(); return; }
    if (fuerza < APRIETE_FUERTE) {
      this.globo.decir('¡Más fuerte!\nDejá el dedo un ratito', 2200);
      Sonido.buu();
      return;
    }
    // ¡Contó! Se llena un corazón
    const c = this.corazones[this.cuenta++];
    c.clearTint().setTint(0xff7eb6);
    this.tweens.add({ targets: c, scale: { from: 1.8, to: 1.1 }, duration: 380, ease: 'Back.Out' });
    brillitos(this, c.x, c.y, 10);
    Sonido.corazon();
    if (this.cuenta < APRIETES_PARA_GANAR) {
      const frases = ['¡Bien!', '¡Eso!', '¡Ya casi!', '¡Uno más!'];
      this.globo.decir(frases[Math.min(this.cuenta - 1, frases.length - 1)], 1500);
      if (this.cuenta === 2) this.roma.sorprenderse();
      this.time.delayedCall(250, () => Sonido.buu());
    } else {
      this.transformar();
    }
  }

  transformar() {
    this.ganado = true;
    const s = this.squishy;
    s.habilitado = false;
    this.globo.ocultar();
    this.flota.stop();
    const W = this.scale.width, H = this.scale.height;
    this.tweens.add({ targets: s.img, y: H * 0.66, duration: 300 });

    // 1) Tiembla de nervios
    s.sacudir(1.5);
    sacudirPantalla(this, 600, 22);
    this.tweens.add({ targets: s.img, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => s.img.setAngle(0) });
    Sonido.risaMalvada();

    // 2) ¡Puf! Destello, brillitos y vuelve a su forma normal
    this.time.delayedCall(700, () => {
      destello(this);
      Sonido.magia(); Vibrar.transformar();
      s.cambiarApariencia('bao_normal');
      s.img.setScale(0.2);
      this.tweens.add({ targets: s.img, scale: 1.15, duration: 700, ease: 'Elastic.Out' });
      brillitos(this, s.img.x, s.img.y - 180, 45);
      this.time.delayedCall(250, () => brillitos(this, s.img.x, s.img.y - 180, 30));
    });

    // 3) Roma festeja y se guarda el progreso
    this.time.delayedCall(1500, () => {
      Sonido.festejo();
      this.roma.festejar(3);
      this.globo.decir('¡Lo salvaste!\nVolvió a ser bueno');
      Guardado.rescatar('bao', 3);
      s.habilitado = true;
      for (let i = 0; i < 3; i++) {
        const e = this.add.image(W / 2 + (i - 1) * 170, H * 0.215, 'chispa').setScale(0).setTint(0xffe14d);
        this.tweens.add({ targets: e, scale: 1.9, angle: 360, duration: 600, delay: 300 + i * 220, ease: 'Back.Out', onStart: () => Sonido.corazon() });
      }
      this.corazones.forEach((c) => this.tweens.add({ targets: c, alpha: 0, duration: 300 }));
    });

    // 4) Botones para seguir
    this.time.delayedCall(2600, () => {
      boton(this, W / 2, H * 0.33, 'Otra vez', () => irAEscena(this, 'prueba'), { ancho: 440, alto: 130, tam: 64, color: 0x9be7ff, borde: 0x2d6f9c });
    });
  }

  // Ya rescatado: se lo puede apretar de mimo
  mimos() {
    const frases = ['¡Qué blandito!', 'Jiji, cosquillas', '¡Gracias, Roma!'];
    this.globo.decir(Phaser.Utils.Array.GetRandom(frases), 1600);
    brillitos(this, this.squishy.img.x, this.squishy.img.y - 200, 8, [0xff7eb6, 0xffffff]);
  }

  irA(escena) {
    irAEscena(this, escena);
  }
}
