// =====================================================================
// OPCIONES: música, sonidos, vibración, dificultad, ver la historia,
// créditos y borrar el progreso (pide confirmación).
// =====================================================================
class EscenaOpciones extends Phaser.Scene {
  constructor() { super('opciones'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    fondoNoche(this, { imagen: 'titulo' });
    this.add.rectangle(0, 0, W, H, 0x1a0b3a, 0.55).setOrigin(0);
    this.add.text(W / 2, H * 0.1, 'Opciones', estiloTexto(100, COLORES.amarillo, '#5a1f00')).setOrigin(0.5);
    iconoCasa(this, 90, 90, () => irAEscena(this, 'titulo'));
    Musica.tocar('titulo');

    const sino = (v) => (v ? 'Sí' : 'No');
    const filas = [
      { txt: () => 'Música: ' + sino(Guardado.datos.musica), accion: () => { Guardado.cambiar('musica', !Guardado.datos.musica); Musica.activo = Guardado.datos.musica; } },
      { txt: () => 'Sonidos: ' + sino(Guardado.datos.sonido), accion: () => Guardado.cambiarSonido() },
      { txt: () => 'Vibración: ' + sino(Guardado.datos.vibracion), accion: () => { Guardado.cambiar('vibracion', !Guardado.datos.vibracion); Vibrar.activo = Guardado.datos.vibracion; Vibrar.soltar(); } },
      { txt: () => 'Dificultad: ' + dif().nombre, accion: () => {
        const orden = ['facil', 'normal', 'dificil'];
        Guardado.cambiar('dificultad', orden[(orden.indexOf(Guardado.datos.dificultad) + 1) % 3]);
      } },
      { txt: () => 'Ver la historia', accion: () => irAEscena(this, 'historia'), color: 0x9be7ff, borde: 0x2d6f9c },
      { txt: () => 'Créditos', accion: () => irAEscena(this, 'creditos'), color: 0x9be7ff, borde: 0x2d6f9c },
      { txt: () => this.confirmar ? '¿Segura? Tocá otra vez' : 'Borrar progreso', accion: () => this.borrar(), color: 0xff8f8f, borde: 0x9c2d2d },
    ];
    this.botones = filas.map((f, i) => {
      const b = boton(this, W / 2, H * (0.22 + i * 0.1), f.txt(), () => { f.accion(); this.refrescar(); },
        { ancho: 760, alto: 130, tam: 56, color: f.color || 0xff7eb6, borde: f.borde || 0x9c2d6b });
      b.fila = f;
      return b;
    });
    this.nota = this.add.text(W / 2, H * 0.92, '', estiloTexto(40, '#ffd3ea')).setOrigin(0.5);
    entrarConFundido(this);
  }

  refrescar() {
    this.botones.forEach((b) => b.texto.setText(b.fila.txt()));
  }

  borrar() {
    if (!this.confirmar) {
      this.confirmar = true;
      this.time.delayedCall(3000, () => { this.confirmar = false; this.refrescar(); });
      return;
    }
    this.confirmar = false;
    Guardado.borrarTodo();
    Sonido.buu();
    this.nota.setText('Listo: el progreso se borró');
  }
}

// =====================================================================
// CRÉDITOS
// =====================================================================
const CREDITOS = [
  ['Roma y los Squishies', 90, COLORES.amarillo],
  ['Un juego hecho para Roma', 54, '#ffffff'],
  ['', 30],
  ['Protagonista', 44, '#ffd3ea'], ['Roma', 64, '#ffffff'],
  ['', 20],
  ['Los squishies', 44, '#ffd3ea'],
  ['Bao, Dumpling, Manteca, Gatito,\nMurciélago, Gelatina, Arañita,\nCaramelo y Calabazón', 50, '#ffffff'],
  ['', 20],
  ['Idea y pruebas', 44, '#ffd3ea'], ['Dami', 60, '#ffffff'],
  ['Fondos', 44, '#ffd3ea'], ['Gemini', 56, '#ffffff'],
  ['Programación, dibujos y música', 44, '#ffd3ea'], ['Claude', 56, '#ffffff'],
  ['', 30],
  ['¡Gracias por jugar!', 70, COLORES.rosa],
];

class EscenaCreditos extends Phaser.Scene {
  constructor() { super('creditos'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    fondoNoche(this, { imagen: this.textures.exists('fondo_final') ? 'final' : 'titulo' });
    this.add.rectangle(0, 0, W, H, 0x1a0b3a, 0.5).setOrigin(0);
    Musica.tocar('titulo');
    const cont = this.add.container(W / 2, H + 50);
    let y = 0;
    for (const [txt, tam, color] of CREDITOS) {
      if (txt) cont.add(this.add.text(0, y, txt, estiloTexto(tam, color)).setOrigin(0.5, 0));
      y += (txt ? tam * (txt.split('\n').length) * 1.25 : 0) + (tam || 30) * 0.6;
    }
    // squishies saltando al final
    const nombres = ['bao', 'dumpling', 'manteca', 'gatito', 'murcielago', 'gelatina', 'arana', 'caramelo', 'calabazon'];
    nombres.forEach((n, i) => {
      const im = this.add.image((i - 4) * 110, y + 160, fotoSquishy(this, n === 'calabazon' ? 'calabazon_bueno' : n + '_normal')).setOrigin(...ORIGEN_SQUISHY).setScale(0.2);
      cont.add(im);
      this.tweens.add({ targets: im, y: im.y - 40, duration: 260, yoyo: true, repeat: -1, delay: i * 90 });
    });
    const alto = y + 260;
    this.tweens.add({ targets: cont, y: Math.min(H * 0.12, H - alto - 160), duration: Math.max(6000, alto * 9), ease: 'Linear' });
    iconoCasa(this, 90, 90, () => irAEscena(this, 'titulo'));
    entrarConFundido(this);
  }
}
