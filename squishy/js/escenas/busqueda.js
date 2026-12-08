// =====================================================================
// BÚSQUEDA CON LINTERNA: está todo oscuro. Mover el dedo alumbra.
// Hay huellas de baba violeta que llevan al escondite, y de vez en cuando
// se ven dos ojitos rojos. Tocar el lugar correcto: ¡salta el squishy!
// =====================================================================
const RADIO_LUZ = 300;   // tamaño de la luz de la linterna (px)
const RES_OSCURO = 4;    // la oscuridad se dibuja a 1/4 de tamaño (ahorra batería)

// Los escondites de cada zona (x, y en proporción de la pantalla)
const LUGARES_BUSQUEDA = {
  pueblo: [{ tipo: 'arbusto', x: 0.22, y: 0.6 }, { tipo: 'buzon', x: 0.52, y: 0.5 }, { tipo: 'tacho', x: 0.8, y: 0.6 },
    { tipo: 'caja', x: 0.68, y: 0.79 }, { tipo: 'calabaza', x: 0.4, y: 0.75 }],
  bosque: [{ tipo: 'arbolHueco', x: 0.78, y: 0.55 }, { tipo: 'hongo', x: 0.24, y: 0.58 }, { tipo: 'tronco', x: 0.5, y: 0.66 },
    { tipo: 'piedra', x: 0.72, y: 0.8 }, { tipo: 'arbusto', x: 0.36, y: 0.82 }],
  castillo: [{ tipo: 'cortina', x: 0.24, y: 0.6 }, { tipo: 'caldero', x: 0.62, y: 0.58 }, { tipo: 'cofre', x: 0.36, y: 0.8 },
    { tipo: 'barril', x: 0.82, y: 0.74 }, { tipo: 'calabaza', x: 0.6, y: 0.84 }],
  cementerio: [{ tipo: 'cripta', x: 0.5, y: 0.53 }, { tipo: 'lapida', x: 0.2, y: 0.62 }, { tipo: 'arbolSeco', x: 0.82, y: 0.62 },
    { tipo: 'lapida', x: 0.7, y: 0.82 }, { tipo: 'calabaza', x: 0.36, y: 0.8 }],
  dulce: [{ tipo: 'chupetin', x: 0.2, y: 0.6 }, { tipo: 'pastel', x: 0.52, y: 0.56 }, { tipo: 'frasco', x: 0.82, y: 0.62 },
    { tipo: 'algodon', x: 0.7, y: 0.82 }, { tipo: 'galletaGrande', x: 0.34, y: 0.8 }],
  polo: [{ tipo: 'iglu', x: 0.24, y: 0.6 }, { tipo: 'pinoNevado', x: 0.56, y: 0.55 }, { tipo: 'bloqueHielo', x: 0.84, y: 0.62 },
    { tipo: 'trineo', x: 0.68, y: 0.82 }, { tipo: 'montonNieve', x: 0.34, y: 0.8 }],
  mar: [{ tipo: 'concha', x: 0.22, y: 0.6 }, { tipo: 'coral', x: 0.54, y: 0.56 }, { tipo: 'rocaMar', x: 0.84, y: 0.63 },
    { tipo: 'cofre', x: 0.68, y: 0.83 }, { tipo: 'algas', x: 0.34, y: 0.8 }],
  nubes: [{ tipo: 'nubeGrande', x: 0.22, y: 0.6 }, { tipo: 'globos', x: 0.54, y: 0.56 }, { tipo: 'arcoChico', x: 0.84, y: 0.63 },
    { tipo: 'regalo', x: 0.68, y: 0.83 }, { tipo: 'estrellaGrande', x: 0.34, y: 0.8 }],
};

class EscenaBusqueda extends Phaser.Scene {
  constructor() { super('busqueda'); }

  init(datos) { this.nivel = nivelPorId(datos.nivelId); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.encontrado = false;

    // ----- La calle del pueblo -----
    const zona = this.nivel.zona || 'pueblo';
    this.zona = zona;
    this.chicle = ZONAS_MAPA.indexOf(zona) >= 4;   // en la Temporada 2 las huellas son de chicle rosa
    Musica.tocar(zona);
    if (!ponerFondo(this, 'busqueda_' + zona)) this.dibujarZona(zona, W, H);

    // ----- Escondites -----
    const lugares = LUGARES_BUSQUEDA[zona] || LUGARES_BUSQUEDA.pueblo;
    this.escondites = lugares.map((l) => this.crearEscondite(l.tipo, W * l.x, H * l.y));
    this.elegido = Phaser.Utils.Array.GetRandom(this.escondites);

    // ----- Huellas de baba hasta el escondite -----
    this.dibujarHuellas(W * 0.5, H * 1.02, this.elegido.x, this.elegido.y + 10);

    // ----- Los ojitos (detrás del escondite, asomándose) -----
    const e = this.elegido;
    this.ojos = this.add.container(e.x + e.ojoX, e.y - e.alto + 6);
    for (const dx of [-34, 34]) {
      const o = this.add.ellipse(dx, 0, 48, 34, 0xff2d3d);
      const brillo = this.add.circle(dx - 8, -6, 7, 0xffffff);
      this.ojos.add([o, brillo]);
    }
    this.ojos.setDepth(e.cont.depth - 0.5);
    this.time.addEvent({ delay: 1700, loop: true, callback: () => this.tweens.add({ targets: this.ojos, scaleY: 0.1, duration: 90, yoyo: true }) });

    // ----- Oscuridad -----
    this.luz = { x: W * 0.5, y: H * 0.88 };
    this.texOscuro = this.textures.createCanvas('oscuridad_' + Date.now(), Math.ceil(W / RES_OSCURO), Math.ceil(H / RES_OSCURO));
    this.oscuro = this.add.image(0, 0, this.texOscuro.key).setOrigin(0).setDisplaySize(W, H).setDepth(30);
    this.events.once('shutdown', () => this.textures.remove(this.texOscuro.key));
    this.dibujarOscuridad();

    // Ojitos que se ven apenas a través de la oscuridad, cada tanto (una pista)
    this.ojosPista = this.add.container(this.ojos.x, this.ojos.y).setDepth(31).setAlpha(0);
    for (const dx of [-34, 34]) this.ojosPista.add(this.add.ellipse(dx, 0, 48, 34, 0xff2d3d));
    this.time.addEvent({ delay: 3200, loop: true, callback: () => { if (!this.encontrado) this.tweens.add({ targets: this.ojosPista, alpha: 0.35, duration: 250, yoyo: true, hold: 350 }); } });

    // ----- Roma, botones y explicación -----
    this.roma = new Roma(this, W * 0.15, H * 0.99, 0.5);
    this.roma.spr.setDepth(40);
    iconoCasa(this, 90, 90, () => irAEscena(this, 'mapa')).setDepth(50);
    iconoSonido(this, W - 90, 90).setDepth(50);
    this.globo = new Globo(this, W * 0.58, H * 0.82, 720, true);
    this.time.delayedCall(450, () => this.globo.decir('¡Qué oscuro! Mové el dedo\npara alumbrar y buscá\nal ' + this.nivel.nombre));

    this.activarLinterna();
    entrarConFundido(this);
  }

  // ---------- Escondites ----------
  crearEscondite(tipo, x, y) {
    const cont = this.add.container(x, y).setDepth(10 + y / 1000);
    const g = this.add.graphics();
    let alto = 200, ancho = 240, ojoX = 0;
    if (tipo === 'arbusto') {
      g.fillStyle(0x1f6b3f, 1);
      for (const [dx, dy, r] of [[-80, -60, 70], [0, -100, 90], [80, -60, 70], [-40, -30, 70], [50, -30, 70]]) g.fillCircle(dx, dy, r);
      g.fillStyle(0x2f8a52, 1); g.fillCircle(-30, -120, 40); g.fillCircle(50, -100, 30);
      alto = 180; ancho = 300; ojoX = -20;
    } else if (tipo === 'buzon') {
      g.fillStyle(0x4a3a2a, 1); g.fillRect(-14, -120, 28, 120);
      g.fillStyle(0xd23b4a, 1); g.fillRoundedRect(-90, -250, 180, 140, { tl: 70, tr: 70, bl: 8, br: 8 });
      g.fillStyle(0x8f1f2c, 1); g.fillRect(-60, -170, 120, 14);
      g.fillStyle(0xffe14d, 1); g.fillRect(80, -240, 12, 60);
      alto = 250; ancho = 200; ojoX = 0;
    } else if (tipo === 'tacho') {
      g.fillStyle(0x7d8aa6, 1); g.fillRoundedRect(-80, -190, 160, 190, 16);
      g.fillStyle(0x5c6884, 1); for (const dx of [-45, 0, 45]) g.fillRect(dx - 6, -170, 12, 150);
      g.fillStyle(0x9aa7c2, 1); g.fillRoundedRect(-95, -215, 190, 32, 14); g.fillRect(-20, -235, 40, 22);
      alto = 225; ancho = 200; ojoX = 0;
    } else if (tipo === 'caja') {
      g.fillStyle(0xb5824a, 1); g.fillRect(-110, -170, 220, 170);
      g.fillStyle(0x8d6232, 1); g.fillRect(-110, -170, 220, 24); g.fillRect(-8, -170, 16, 170);
      g.fillStyle(0xd9a46a, 1); g.fillTriangle(-110, -170, -40, -170, -130, -230); g.fillTriangle(110, -170, 40, -170, 130, -230);
      alto = 175; ancho = 240; ojoX = 30;
    } else if (tipo === 'calabaza') {
      g.fillStyle(0xd4520a, 1); g.fillEllipse(0, -80, 240, 170);
      g.fillStyle(0xff8a1e, 1); g.fillEllipse(-45, -80, 120, 165); g.fillEllipse(45, -80, 120, 165);
      g.fillStyle(0x5c8f2a, 1); g.fillRect(-10, -190, 20, 40);
      alto = 165; ancho = 250; ojoX = 60;
    }
    else if (tipo === 'hongo') {
      g.fillStyle(0xf3e7cf, 1); g.fillRoundedRect(-40, -140, 80, 140, 20);
      g.fillStyle(0xd23b6a, 1); g.fillEllipse(0, -150, 260, 140); g.fillRect(-130, -150, 260, 20);
      g.fillStyle(0xffffff, 0.9); for (const [dx, dy, r] of [[-60, -170, 18], [20, -190, 14], [70, -160, 16], [-10, -150, 10]]) g.fillCircle(dx, dy, r);
      alto = 215; ancho = 260; ojoX = -30;
    } else if (tipo === 'tronco') {
      g.fillStyle(0x6b4226, 1); g.fillRoundedRect(-150, -110, 300, 110, 50);
      g.fillStyle(0x8a5a3b, 1); g.fillEllipse(130, -55, 70, 110);
      g.lineStyle(5, 0x4a2c16, 1); g.strokeEllipse(130, -55, 40, 70); g.lineBetween(-120, -70, 60, -70);
      alto = 115; ancho = 300; ojoX = -40;
    } else if (tipo === 'arbolHueco') {
      g.fillStyle(0x5a3820, 1); g.fillRect(-70, -320, 140, 320);
      g.fillStyle(0x1e4a3a, 1); g.fillCircle(0, -340, 120); g.fillCircle(-90, -300, 80); g.fillCircle(90, -300, 80);
      g.fillStyle(0x1a0d06, 1); g.fillEllipse(0, -150, 70, 100);
      alto = 200; ancho = 200; ojoX = 0;
    } else if (tipo === 'piedra') {
      g.fillStyle(0x6f6a88, 1); g.fillEllipse(0, -70, 260, 150);
      g.fillStyle(0x8c87a8, 1); g.fillEllipse(-30, -95, 140, 60);
      alto = 140; ancho = 260; ojoX = 20;
    } else if (tipo === 'lapida') {
      g.fillStyle(0x8a84a8, 1); g.fillRoundedRect(-90, -230, 180, 230, { tl: 90, tr: 90, bl: 6, br: 6 });
      g.fillStyle(0x6b6488, 1); g.fillRect(-10, -190, 20, 90); g.fillRect(-40, -165, 80, 20);
      g.fillStyle(0xff7eb6, 1); g.fillCircle(-50, -10, 14); g.fillCircle(55, -8, 12);
      alto = 230; ancho = 190; ojoX = 0;
    } else if (tipo === 'cripta') {
      g.fillStyle(0x5c567a, 1); g.fillRect(-130, -230, 260, 230);
      g.fillStyle(0x4a4466, 1); g.fillTriangle(-150, -230, 150, -230, 0, -320);
      g.fillStyle(0x1d1830, 1); g.fillRoundedRect(-50, -150, 100, 150, { tl: 50, tr: 50, bl: 0, br: 0 });
      alto = 300; ancho = 280; ojoX = 0;
    } else if (tipo === 'arbolSeco') {
      g.lineStyle(30, 0x3a2a3a, 1); g.lineBetween(0, 0, 0, -260);
      g.lineStyle(18, 0x3a2a3a, 1); g.lineBetween(0, -180, -110, -290); g.lineBetween(0, -220, 100, -320); g.lineBetween(-60, -240, -40, -340);
      g.fillStyle(0x3a2a3a, 1); g.fillEllipse(0, -10, 120, 40);
      alto = 270; ancho = 240; ojoX = 0;
    }
    else if (tipo === 'cortina') {
      g.fillStyle(0x8b1f4a, 1); g.fillRect(-120, -330, 240, 330);
      g.fillStyle(0xa8325e, 1); for (const dx of [-90, -30, 30, 90]) g.fillRect(dx - 12, -330, 24, 330);
      g.fillStyle(0xffe14d, 1); g.fillRect(-130, -345, 260, 22);
      alto = 250; ancho = 240; ojoX = 70;
    } else if (tipo === 'caldero') {
      g.fillStyle(0x2a2a3a, 1); g.fillEllipse(0, -80, 240, 170); g.fillRect(-90, -10, 20, 30); g.fillRect(70, -10, 20, 30);
      g.fillStyle(0x7fc97a, 1); g.fillEllipse(0, -150, 210, 46);
      g.fillStyle(0xd4f5c4, 0.8); g.fillCircle(-40, -165, 14); g.fillCircle(30, -172, 10);
      alto = 170; ancho = 240; ojoX = 0;
    } else if (tipo === 'cofre') {
      g.fillStyle(0x8a5a3b, 1); g.fillRect(-120, -130, 240, 130); g.fillRoundedRect(-120, -190, 240, 70, { tl: 50, tr: 50, bl: 0, br: 0 });
      g.fillStyle(0xffe14d, 1); g.fillRect(-120, -125, 240, 14); g.fillRect(-14, -140, 28, 40);
      alto = 190; ancho = 240; ojoX = 40;
    } else if (tipo === 'barril') {
      g.fillStyle(0x7a4a2b, 1); g.fillRoundedRect(-85, -220, 170, 220, 40);
      g.fillStyle(0x4a2c16, 1); g.fillRect(-90, -180, 180, 16); g.fillRect(-90, -50, 180, 16);
      alto = 220; ancho = 180; ojoX = 0;
    }
    // ---- Pueblo Dulce ----
    else if (tipo === 'chupetin') {
      g.fillStyle(0xf3e7cf, 1); g.fillRect(-12, -200, 24, 200);
      g.fillStyle(0xff7eb6, 1); g.fillCircle(0, -270, 110);
      g.lineStyle(18, 0xffffff, 0.9); g.beginPath(); g.arc(0, -270, 70, 0, 4.7); g.strokePath();
      g.lineStyle(14, 0x7fd3ee, 0.9); g.beginPath(); g.arc(0, -270, 35, 1, 5.5); g.strokePath();
      alto = 260; ancho = 230; ojoX = 0;
    } else if (tipo === 'pastel') {
      g.fillStyle(0xb9773a, 1); g.fillRoundedRect(-130, -150, 260, 150, 18);
      g.fillStyle(0xffc2e0, 1); g.fillRoundedRect(-140, -175, 280, 50, 24);
      for (const dx of [-100, -40, 20, 80]) g.fillEllipse(dx + 10, -125, 34, 50);
      g.fillStyle(0xff2d55, 1); g.fillCircle(0, -190, 22);
      alto = 200; ancho = 280; ojoX = 0;
    } else if (tipo === 'frasco') {
      g.fillStyle(0xbfe6ff, 0.55); g.fillRoundedRect(-95, -230, 190, 230, 40);
      for (const [dx, dy, c] of [[-50, -40, 0xff7eb6], [10, -55, 0xffe14d], [55, -35, 0x9be58a], [-30, -100, 0x7fd3ee], [35, -110, 0xff7eb6], [-55, -150, 0xffe14d], [20, -165, 0xc9a7ff]]) { g.fillStyle(c, 1); g.fillCircle(dx, dy, 26); }
      g.fillStyle(0xd23b4a, 1); g.fillRoundedRect(-80, -265, 160, 40, 10);
      alto = 260; ancho = 200; ojoX = 0;
    } else if (tipo === 'algodon') {
      g.fillStyle(0xf3e7cf, 1); g.fillRect(-10, -160, 20, 160);
      g.fillStyle(0xffb3dc, 1);
      for (const [dx, dy, r] of [[-60, -220, 70], [10, -260, 85], [70, -210, 65], [0, -180, 70]]) g.fillCircle(dx, dy, r);
      g.fillStyle(0xffe0f0, 1); g.fillCircle(-20, -270, 30);
      alto = 250; ancho = 240; ojoX = 0;
    } else if (tipo === 'galletaGrande') {
      g.fillStyle(0xd9963f, 1); g.fillEllipse(0, -100, 260, 210);
      g.fillStyle(0x5a3216, 1); for (const [dx, dy] of [[-60, -140], [40, -160], [70, -80], [-30, -60], [-80, -90], [10, -110]]) g.fillEllipse(dx, dy, 26, 20);
      alto = 200; ancho = 260; ojoX = 40;
    }
    // ---- Polo Squishy ----
    else if (tipo === 'iglu') {
      g.fillStyle(0xe8f2ff, 1); g.slice(0, 0, 150, Math.PI, 0, false); g.fillPath();
      g.lineStyle(5, 0xb8c8e0, 1); g.beginPath(); g.arc(0, 0, 150, Math.PI, 0, false); g.strokePath();
      g.lineStyle(4, 0xb8c8e0, 1); for (const yy of [-50, -100]) g.lineBetween(-140 + (yy === -100 ? 30 : 0), yy, 140 - (yy === -100 ? 30 : 0), yy);
      g.fillStyle(0x2a3550, 1); g.fillRoundedRect(-45, -80, 90, 80, { tl: 45, tr: 45, bl: 0, br: 0 });
      alto = 150; ancho = 300; ojoX = 60;
    } else if (tipo === 'pinoNevado') {
      g.fillStyle(0x5a3820, 1); g.fillRect(-16, -50, 32, 50);
      g.fillStyle(0x2f6a5a, 1); g.fillTriangle(-130, -40, 130, -40, 0, -230); g.fillTriangle(-100, -150, 100, -150, 0, -320);
      g.fillStyle(0xffffff, 0.95); g.fillTriangle(-60, -175, 60, -175, 0, -280); g.fillEllipse(-60, -48, 90, 22); g.fillEllipse(60, -48, 90, 22);
      alto = 230; ancho = 260; ojoX = 0;
    } else if (tipo === 'bloqueHielo') {
      g.fillStyle(0x9fd8f5, 0.9); g.fillRoundedRect(-110, -190, 220, 190, 18);
      g.fillStyle(0xd8f3ff, 0.8); g.fillTriangle(-90, -170, -20, -170, -90, -90); g.fillRect(40, -160, 18, 100);
      alto = 190; ancho = 230; ojoX = 0;
    } else if (tipo === 'trineo') {
      g.fillStyle(0xd23b4a, 1); g.fillRoundedRect(-130, -120, 260, 80, 20); g.fillRect(-100, -160, 30, 50);
      g.lineStyle(12, 0x8a5a3b, 1); g.lineBetween(-140, -20, 130, -20); g.lineBetween(-100, -40, -100, -20); g.lineBetween(90, -40, 90, -20);
      g.beginPath(); g.arc(130, -50, 30, -Math.PI / 2, Math.PI / 2); g.strokePath();
      alto = 160; ancho = 280; ojoX = 30;
    } else if (tipo === 'montonNieve') {
      g.fillStyle(0xf4f8ff, 1); for (const [dx, dy, r] of [[-80, -50, 70], [0, -90, 90], [80, -50, 70], [-30, -30, 70], [40, -30, 70]]) g.fillCircle(dx, dy, r);
      g.fillStyle(0xd0deef, 1); g.fillEllipse(30, -10, 220, 30);
      alto = 175; ancho = 300; ojoX = -20;
    }
    // ---- Mar Burbuja ----
    else if (tipo === 'concha') {
      g.fillStyle(0xf7b6c8, 1); g.slice(0, -10, 130, Math.PI, 0, false); g.fillPath();
      g.lineStyle(6, 0xd8789a, 1); for (let k = 1; k < 6; k++) { const a = Math.PI + k * Math.PI / 6; g.lineBetween(0, -10, Math.cos(a) * 125, -10 + Math.sin(a) * 125); }
      g.fillStyle(0xf7b6c8, 1); g.fillRoundedRect(-40, -20, 80, 26, 10);
      alto = 140; ancho = 270; ojoX = 0;
    } else if (tipo === 'coral') {
      g.lineStyle(34, 0xff7a6a, 1); g.lineBetween(0, 0, 0, -200); g.lineBetween(0, -90, -80, -170); g.lineBetween(0, -120, 80, -230); g.lineBetween(-80, -170, -90, -250);
      g.fillStyle(0xff7a6a, 1); for (const [x, y] of [[0, -200], [-90, -250], [80, -230]]) g.fillCircle(x, y, 17);
      alto = 200; ancho = 230; ojoX = 0;
    } else if (tipo === 'rocaMar') {
      g.fillStyle(0x5a6a8a, 1); g.fillEllipse(0, -80, 250, 170);
      g.fillStyle(0x7a8aaa, 1); g.fillEllipse(-30, -110, 130, 60);
      g.fillStyle(0x3fae7a, 1); g.fillEllipse(70, -150, 40, 80);
      alto = 160; ancho = 260; ojoX = 20;
    } else if (tipo === 'algas') {
      g.fillStyle(0x2f9a6a, 1); for (const [dx, h] of [[-70, 230], [-25, 290], [25, 260], [70, 210]]) g.fillEllipse(dx, -h / 2, 44, h);
      g.fillStyle(0x4fc28a, 1); for (const [dx, h] of [[-45, 180], [45, 200]]) g.fillEllipse(dx, -h / 2, 30, h);
      alto = 220; ancho = 220; ojoX = 0;
    }
    // ---- Reino de las Nubes ----
    else if (tipo === 'nubeGrande') {
      g.fillStyle(0xffffff, 1); for (const [dx, dy, r] of [[-90, -60, 70], [0, -110, 95], [90, -60, 70], [-40, -40, 70], [50, -40, 70]]) g.fillCircle(dx, dy, r);
      g.fillStyle(0xe8dcf8, 1); g.fillEllipse(0, -10, 260, 30);
      alto = 190; ancho = 320; ojoX = 0;
    } else if (tipo === 'globos') {
      g.lineStyle(4, 0xffffff, 0.8); g.lineBetween(0, 0, -50, -200); g.lineBetween(0, 0, 0, -240); g.lineBetween(0, 0, 50, -190);
      for (const [x, y, c] of [[-50, -240, 0xff7eb6], [0, -290, 0x7fd3ee], [50, -230, 0xffe14d]]) { g.fillStyle(c, 1); g.fillEllipse(x, y, 90, 110); }
      g.fillStyle(0xb98a5b, 1); g.fillRoundedRect(-40, -30, 80, 30, 8);
      alto = 200; ancho = 200; ojoX = 0;
    } else if (tipo === 'arcoChico') {
      [0xff6b7a, 0xffa53a, 0xffe14d, 0x7ee08a, 0x7fc8ff, 0xb48cff].forEach((c, k) => { g.lineStyle(18, c, 1); g.beginPath(); g.arc(0, 0, 130 - k * 17, Math.PI, 0, false); g.strokePath(); });
      g.fillStyle(0xffffff, 1); g.fillCircle(-120, 0, 40); g.fillCircle(120, 0, 40);
      alto = 140; ancho = 300; ojoX = 0;
    } else if (tipo === 'regalo') {
      g.fillStyle(0xc9a7ff, 1); g.fillRect(-100, -160, 200, 160);
      g.fillStyle(0xff7eb6, 1); g.fillRect(-16, -160, 32, 160); g.fillRect(-115, -185, 230, 40);
      g.fillEllipse(-40, -205, 80, 50); g.fillEllipse(40, -205, 80, 50);
      alto = 190; ancho = 230; ojoX = 0;
    } else if (tipo === 'estrellaGrande') {
      const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 55 : 125; pts.push({ x: Math.cos(a) * r, y: -120 + Math.sin(a) * r }); }
      g.fillStyle(0xffe14d, 1); g.fillPoints(pts, true);
      g.fillStyle(0xfff6c0, 1); g.fillCircle(-20, -140, 20);
      alto = 220; ancho = 250; ojoX = 0;
    }
    cont.add(g);
    return { tipo, cont, x, y, alto, ancho, ojoX };
  }

  // Piso y decorado de cada zona (cuando no hay imagen de fondo)
  dibujarZona(zona, W, H) {
    fondoNoche(this, { colinas: false, luna: [0.82, 0.12] });
    const g = this.add.graphics();
    if (zona === 'castillo') {
      g.fillStyle(0x2e2250, 1); g.fillRect(0, 0, W, H * 0.5);                 // pared de piedra
      g.fillStyle(0x3a2d60, 1);
      for (let y = 0; y < H * 0.5; y += 90) for (let x = (y / 90) % 2 ? -60 : 0; x < W; x += 120) g.fillRoundedRect(x + 4, y + 4, 112, 82, 10);
      for (const fx of [0.3, 0.7]) {                                          // ventanas en arco con luna
        g.fillStyle(0x1a0b3a, 1); g.fillRoundedRect(W * fx - 90, H * 0.12, 180, 260, { tl: 90, tr: 90, bl: 0, br: 0 });
        g.fillStyle(0xfff4c9, 0.8); g.fillCircle(W * fx + 30, H * 0.12 + 80, 26);
      }
      for (const fx of [0.08, 0.5, 0.92]) {                                   // antorchas
        g.fillStyle(0x6b4226, 1); g.fillRect(W * fx - 10, H * 0.3, 20, 70);
        g.fillStyle(0xffb03a, 1); g.fillEllipse(W * fx, H * 0.3 - 20, 44, 64); g.fillStyle(0xffe14d, 1); g.fillEllipse(W * fx, H * 0.3 - 12, 22, 36);
      }
      g.fillStyle(0x3d2d5c, 1); g.fillRect(0, H * 0.5, W, H * 0.5);           // piso a cuadros
      g.fillStyle(0x4a3870, 1);
      for (let y = H * 0.5; y < H; y += 130) for (let x = ((y - H * 0.5) / 130) % 2 ? 0 : 130; x < W; x += 260) g.fillRect(x, y, 130, 130);
      g.fillStyle(0x8b1f4a, 1); g.fillRect(W * 0.42, H * 0.5, W * 0.16, H * 0.5);   // alfombra
    } else if (zona === 'bosque') {
      for (let k = 0; k < 7; k++) {   // pinos al fondo
        const x = k * W / 6, y = H * 0.4;
        g.fillStyle(0x163a2d, 1); g.fillTriangle(x - 110, y, x + 110, y, x, y - 380);
        g.fillStyle(0x1e4a3a, 1); g.fillTriangle(x - 80, y - 120, x + 80, y - 120, x, y - 420);
      }
      g.fillStyle(0x22402f, 1); g.fillRect(0, H * 0.38, W, H * 0.62);
      g.fillStyle(0x2c5039, 1);
      for (let k = 0; k < 40; k++) { const x = (k * 137) % W, y = H * 0.42 + ((k * 89) % (H * 0.56)); g.fillTriangle(x - 14, y, x + 14, y, x, y - 34); }
    } else if (zona === 'cementerio') {
      g.fillStyle(0x2a2440, 1);
      for (let k = 0; k < 6; k++) { const x = W * (0.08 + k * 0.17); g.fillRoundedRect(x - 40, H * 0.3, 80, 110, { tl: 40, tr: 40, bl: 0, br: 0 }); }
      g.fillStyle(0x1d1830, 1); for (let x = 0; x < W; x += 60) g.fillRect(x, H * 0.33, 10, 120);
      g.fillRect(0, H * 0.35, W, 10);
      g.fillStyle(0x3a3550, 1); g.fillRect(0, H * 0.38, W, H * 0.62);
      g.fillStyle(0xc9b8ff, 0.08);
      for (let k = 0; k < 8; k++) g.fillEllipse((k * 197) % W, H * 0.45 + k * H * 0.07, 500, 90);   // niebla
    } else if (zona === 'nubes') {
      g.fillStyle(0xf0e8ff, 1); g.fillRect(0, H * 0.38, W, H * 0.62);
      for (let x = 0; x < W + 100; x += 130) g.fillCircle(x, H * 0.38, 70);
    } else if (zona === 'mar') {
      g.fillStyle(0x0d3a6e, 1); g.fillRect(0, 0, W, H * 0.4);
      g.fillStyle(0xc9b8d8, 1); g.fillRect(0, H * 0.38, W, H * 0.62);
    } else if (zona === 'polo') {
      g.fillStyle(0x8fa8d8, 1); g.fillTriangle(-100, H * 0.38, W * 0.3, H * 0.15, W * 0.7, H * 0.38); g.fillTriangle(W * 0.4, H * 0.38, W * 0.75, H * 0.2, W * 1.1, H * 0.38);
      g.fillStyle(0xe8f2ff, 1); g.fillRect(0, H * 0.38, W, H * 0.62);
    } else if (zona === 'dulce') {
      g.fillStyle(0x4a2a3a, 1);                                                 // casitas de galletita
      for (let k = 0; k < 4; k++) { const x = W * (0.12 + k * 0.26); g.fillRect(x - 100, H * 0.2, 200, H * 0.18); g.fillStyle(0xffc2e0, 0.5); g.fillRect(x - 110, H * 0.19, 220, 28); g.fillStyle(0x4a2a3a, 1); }
      g.fillStyle(0x5a3216, 1); g.fillRect(0, H * 0.38, W, H * 0.62);          // baldosas de chocolate
      g.fillStyle(0x6b3f1f, 1);
      for (let y = H * 0.42; y < H; y += 150) for (let x = (y / 150) % 2 ? 0 : 90; x < W; x += 180) g.fillRoundedRect(x, y, 170, 140, 16);
    } else {
      g.fillStyle(0x2a1e45, 1); g.fillRect(0, H * 0.38, W, H * 0.62);       // vereda
      g.fillStyle(0x342657, 1);
      for (let y = H * 0.42; y < H; y += 150) for (let x = (y / 150) % 2 ? 0 : 90; x < W; x += 180) g.fillRect(x, y, 170, 140);
      g.fillStyle(0x1d1433, 1); g.fillRect(0, H * 0.36, W, H * 0.03);        // cordón
      this.farol(W * 0.08, H * 0.5);
    }
  }

  farol(x, y) {
    const g = this.add.graphics();
    g.fillStyle(0x1d1433, 1); g.fillRect(x - 10, y - 420, 20, 420);
    g.fillRoundedRect(x - 40, y - 480, 80, 70, 14);
    g.fillStyle(0x3d3366, 1); g.fillRect(x - 28, y - 468, 56, 46);  // lamparita apagada
  }

  dibujarHuellas(x0, y0, x1, y1) {
    const g = this.add.graphics().setDepth(9);
    const curva = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(x0, y0),
      new Phaser.Math.Vector2((x0 + x1) / 2 + Phaser.Math.Between(-250, 250), (y0 + y1) / 2),
      new Phaser.Math.Vector2(x1, y1));
    const pasos = Math.max(5, Math.round(curva.getLength() / 85));
    for (let i = 1; i < pasos; i++) {
      const p = curva.getPoint(i / pasos), t = curva.getTangent(i / pasos);
      const lado = i % 2 ? 1 : -1;
      const px = p.x - t.y * 18 * lado, py = p.y + t.x * 18 * lado;
      g.fillStyle(this.chicle ? 0xff4fa3 : 0x9b4be0, 0.85); g.fillEllipse(px, py, 34, 44);
      g.fillStyle(this.chicle ? 0xffa8d8 : 0xc58cff, 0.8); g.fillCircle(px - 8, py - 22, 7); g.fillCircle(px + 8, py - 22, 7);
    }
  }

  // ---------- Linterna ----------
  dibujarOscuridad() {
    const ctx = this.texOscuro.getContext(), R = RES_OSCURO;
    const w = this.texOscuro.width, h = this.texOscuro.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(6,2,18,0.96)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-out';
    const lx = this.luz.x / R, ly = this.luz.y / R, r = RADIO_LUZ / R;
    const gr = ctx.createRadialGradient(lx, ly, r * 0.15, lx, ly, r);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.65, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    this.texOscuro.refresh();
  }

  activarLinterna() {
    let inicio = null;
    const mover = (p) => { this.luz.x = p.x; this.luz.y = p.y; this.dibujarOscuridad(); };
    this.input.on('pointerdown', (p) => {
      if (this.encontrado) return;
      Sonido.despertar();
      inicio = { x: p.x, y: p.y, t: performance.now() };
      mover(p);
      this.globo.ocultar();
    });
    this.input.on('pointermove', (p) => { if (p.isDown && !this.encontrado) mover(p); });
    this.input.on('pointerup', (p) => {
      if (!inicio || this.encontrado) return;
      const corto = performance.now() - inicio.t < 450 && Phaser.Math.Distance.Between(p.x, p.y, inicio.x, inicio.y) < 40;
      inicio = null;
      if (corto) this.tocar(p.x, p.y);
    });
  }

  tocar(x, y) {
    if (y < 180) return; // botones de arriba
    const e = this.escondites.find((q) => Math.abs(x - q.x) < q.ancho / 2 + 20 && y < q.y + 30 && y > q.y - q.alto - 70);
    if (!e) return;
    if (e === this.elegido) { this.encontrar(); return; }
    // No estaba ahí: se mueve un poquito y algo gracioso
    Sonido.plop(); Vibrar.toque();
    this.tweens.add({ targets: e.cont, angle: { from: -5, to: 5 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => e.cont.setAngle(0) });
    const frases = {
      arbusto: '¡Miau! Era un gatito', tacho: 'Sólo hay basura...', buzon: 'Sólo cartas', caja: 'Está vacía', calabaza: 'Es una calabaza común',
      hongo: '¡Es un hongo que brilla!', tronco: 'Sólo hay hormiguitas', arbolHueco: 'Hay un búho durmiendo', piedra: 'Es una piedra',
      lapida: 'Sólo flores', cripta: '¡Puaj, telarañas!', arbolSeco: 'Sólo ramitas',
      cortina: 'Sólo polvo, ¡achís!', caldero: 'Es sopa de calabaza', cofre: 'Está lleno de medias', barril: 'Huele a manzana',
      chupetin: 'Es un chupetín gigante', pastel: '¡Qué rica torta!', frasco: 'Sólo caramelos', algodon: 'Es algodón de azúcar', galletaGrande: '¡Crunch! Una galleta',
      iglu: 'Hay una lucecita adentro', concha: '¡Una perla!', nubeGrande: 'Sólo nube suavecita', globos: '¡Globos de fiesta!', arcoChico: '¡Qué colores!', regalo: 'Es un regalo... ¡para después!', estrellaGrande: '¡Brilla mucho!', coral: 'Hay pececitos', rocaMar: 'Hay un cangrejito', algas: '¡Cosquillas de algas!', pinoNevado: '¡Te cayó nieve encima!', bloqueHielo: 'Es hielo, ¡brrr!', trineo: '¡Qué lindo trineo!', montonNieve: 'Sólo nieve',
    };
    this.globo.decir(frases[e.tipo] + '\n¡Seguí las huellas!', 1900);
  }

  encontrar() {
    this.encontrado = true;
    const e = this.elegido;
    Sonido.risaMalvada(); Vibrar.soltar();
    this.tweens.add({ targets: this.oscuro, alpha: 0, duration: 500 });
    this.ojos.setVisible(false); this.ojosPista.setVisible(false);
    // ¡Salta el squishy desde atrás del escondite!
    const img = this.add.image(e.x + e.ojoX, e.y - e.alto * 0.3, fotoSquishy(this, this.nivel.mala))
      .setOrigin(...ORIGEN_SQUISHY).setScale(0.3).setDepth(e.cont.depth - 0.4);
    this.tweens.add({
      targets: img, y: e.y - e.alto - 40, scale: 0.6, duration: 380, ease: 'Back.Out',
      onComplete: () => {
        img.setDepth(35);
        this.tweens.add({ targets: img, x: this.W / 2, y: this.H * 0.45, scale: 0.9, duration: 500, ease: 'Quad.Out' });
      },
    });
    this.roma.sorprenderse(1400);
    this.time.delayedCall(600, () => this.globo.decir('¡Te encontré!\n¡Ahora vas a ver!'));
    this.time.delayedCall(2200, () => irAEscena(this, this.nivel.escena));
  }
}
