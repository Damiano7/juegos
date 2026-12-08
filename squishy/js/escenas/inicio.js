// =====================================================================
// ESCENA "carga": prepara los dibujos de Roma y las texturas base.
// =====================================================================
class EscenaCarga extends Phaser.Scene {
  constructor() { super('carga'); }
  preload() {
    const W = this.scale.width, H = this.scale.height;
    const t = this.add.text(W / 2, H / 2, 'Cargando...', estiloTexto(64)).setOrigin(0.5);
    this.load.on('progress', (p) => t.setText('Cargando... ' + Math.round(p * 100) + '%'));
    cargarRoma(this, 1.3);
    cargarFondos(this);
  }
  create() {
    crearTexturasBase(this);
    this.scene.start('titulo');
  }
}

// =====================================================================
// ESCENA "titulo": Roma, Calabazón espiando y el botón ¡JUGAR!
// =====================================================================
class EscenaTitulo extends Phaser.Scene {
  constructor() { super('titulo'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    fondoNoche(this, { imagen: 'titulo' });
    Musica.tocar('titulo');

    // ----- Título -----
    const roma = this.add.text(W / 2, H * 0.14, 'ROMA', estiloTexto(210, COLORES.amarillo, '#5a1f00')).setOrigin(0.5);
    this.tweens.add({ targets: roma, scale: 1.05, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.text(W / 2, H * 0.215, 'y los', estiloTexto(66)).setOrigin(0.5);
    // "SQUISHIES" con cada letra de un color, que saltan en ola
    const palabra = 'SQUISHIES';
    const colores = ['#ff7eb6', '#9be7ff', '#ffe14d', '#b8f28c', '#c9a7ff', '#ff9f6b', '#ff7eb6', '#9be7ff', '#ffe14d'];
    const letras = [...palabra].map((letra, i) => this.add.text(0, H * 0.28, letra, estiloTexto(138, colores[i])).setOrigin(0.5));
    const espacio = 4, total = letras.reduce((a, l) => a + l.width, 0) + espacio * (letras.length - 1);
    let x = W / 2 - total / 2;
    letras.forEach((l, i) => {
      l.x = x + l.width / 2; x += l.width + espacio;
      this.tweens.add({ targets: l, y: l.y - 18, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 90 });
      this.tweens.add({ targets: l, angle: { from: -4, to: 4 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 60 });
    });

    // ----- Calabazón espiando en la colina -----
    this.calabazon = new Squishy(this, W * 0.72, H * 0.63, 'calabazon', 0.85);
    this.calabazon.alApretar = () => { Sonido.despertar(); Sonido.apretar(); Vibrar.apretar(); };
    this.calabazon.alSoltar = () => { Sonido.risaMalvada(); this.reirse(); };
    this.time.addEvent({ delay: 4200, loop: true, callback: () => this.reirse() });

    // Un squishy embrujado chiquito al lado
    this.baoMalo = new Squishy(this, W * 0.5, H * 0.76, 'bao_halloween', 0.45);
    this.baoMalo.alApretar = () => { Sonido.despertar(); Sonido.apretar(); Vibrar.apretar(); };
    this.baoMalo.alSoltar = () => { Sonido.buu(); };
    this.tweens.add({ targets: this.baoMalo.img, x: W * 0.56, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // ----- Roma -----
    this.roma = new Roma(this, W * 0.25, H * 0.905, 1.02);
    this.roma.spr.setInteractive({ useHandCursor: true });
    this.roma.spr.on('pointerdown', () => {
      Sonido.despertar();
      if (this.roma.ocupada) return;
      Sonido.festejo(); Vibrar.soltar();
      this.roma.festejar(2);
    });

    // ----- Botones -----
    this.botonJugar = boton(this, W / 2, H * 0.935, '¡JUGAR!', () => this.jugar(), { ancho: 560, alto: 160, tam: 84 });
    this.tweens.add({ targets: this.botonJugar, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    iconoSonido(this, W - 90, 90);
    iconoOpciones(this, 90, 90, () => irAEscena(this, 'opciones'));
    // ¿ya rescató a todos? medalla de juego completado
    if (Guardado.estaRescatado('calabazon')) {
      const todo = Guardado.estaRescatado('reina');
      const ids = (todo ? NIVELES : NIVELES.slice(0, PRIMERO_T2)).map((n) => n.id);
      const total = ids.reduce((a, id) => a + (Guardado.datos.estrellas[id] || 0), 0);
      const texto = (todo ? '¡Juego completado!  ' : '¡Temporada 1 lista!  ') + total + '/' + ids.length * 3;
      const medalla = this.add.container(W / 2, H * 0.365);
      const g = this.add.graphics();
      g.fillStyle(0x2a0f4f, 0.85); g.fillRoundedRect(-340, -50, 680, 100, 50);
      medalla.add([g, this.add.text(25, 0, texto, estiloTexto(44, COLORES.amarillo)).setOrigin(0.5)]);
      const c = this.add.image(-290, 0, 'chispa').setTint(0xffe14d).setScale(0.9); medalla.add(c);
      this.tweens.add({ targets: c, angle: 360, duration: 3000, repeat: -1 });
    }
    this.add.text(24, H - 20, 'v' + VERSION_JUEGO, estiloTexto(34, '#c9a7ff')).setOrigin(0, 1).setAlpha(0.8);

    entrarConFundido(this);
  }

  reirse() {
    this.calabazon.sacudir(0.8);
    this.tweens.add({ targets: this.calabazon.img, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => this.calabazon.img.setAngle(0) });
  }

  jugar() {
    // En Android: pantalla completa y vertical (si el navegador lo permite)
    try {
      const doc = document.documentElement;
      if (!document.fullscreenElement && doc.requestFullscreen && !window.matchMedia('(display-mode: fullscreen)').matches) {
        // esperar a que termine de agrandarse la pantalla antes de armar el mapa
        const fin = doc.requestFullscreen({ navigationUI: 'hide' })
          .then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); })
          .then(() => new Promise((r) => setTimeout(r, 350)));
        Promise.race([fin.catch(() => {}), new Promise((r) => setTimeout(r, 900))]).then(() => irAEscena(this, this.destino()));
        return;
      }
    } catch (e) { /* nada */ }
    irAEscena(this, this.destino());
  }

  // la primera vez se cuenta la historia; después, directo al mapa
  destino() { return Guardado.datos.vioHistoria ? 'mapa' : 'historia';
  }
}
