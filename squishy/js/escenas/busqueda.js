// =====================================================================
// BÚSQUEDA CON LINTERNA: está todo oscuro. Mover el dedo alumbra.
// Hay huellas de baba violeta que llevan al escondite, y de vez en cuando
// se ven dos ojitos rojos. Tocar el lugar correcto: ¡salta el squishy!
// =====================================================================
const RADIO_LUZ = 300;   // tamaño de la luz de la linterna (px)
const RES_OSCURO = 4;    // la oscuridad se dibuja a 1/4 de tamaño (ahorra batería)

class EscenaBusqueda extends Phaser.Scene {
  constructor() { super('busqueda'); }

  init(datos) { this.nivel = nivelPorId(datos.nivelId); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.encontrado = false;

    // ----- La calle del pueblo -----
    if (!ponerFondo(this, 'busqueda_' + (this.nivel.zona || 'pueblo'))) {
      fondoNoche(this, { colinas: false, luna: [0.82, 0.12] });
      const g = this.add.graphics();
      g.fillStyle(0x2a1e45, 1); g.fillRect(0, H * 0.38, W, H * 0.62);       // vereda
      g.fillStyle(0x342657, 1);
      for (let y = H * 0.42; y < H; y += 150) for (let x = (y / 150) % 2 ? 0 : 90; x < W; x += 180) g.fillRect(x, y, 170, 140);
      g.fillStyle(0x1d1433, 1); g.fillRect(0, H * 0.36, W, H * 0.03);        // cordón
      this.farol(W * 0.08, H * 0.5);
    }

    // ----- Escondites -----
    const lugares = [
      { tipo: 'arbusto', x: 0.22, y: 0.6 }, { tipo: 'buzon', x: 0.52, y: 0.5 }, { tipo: 'tacho', x: 0.8, y: 0.6 },
      { tipo: 'caja', x: 0.68, y: 0.79 }, { tipo: 'calabaza', x: 0.4, y: 0.75 },
    ];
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
    cont.add(g);
    return { tipo, cont, x, y, alto, ancho, ojoX };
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
      g.fillStyle(0x9b4be0, 0.85); g.fillEllipse(px, py, 34, 44);
      g.fillStyle(0xc58cff, 0.8); g.fillCircle(px - 8, py - 22, 7); g.fillCircle(px + 8, py - 22, 7);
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
    const frases = { arbusto: '¡Miau! Era un gatito', tacho: 'Sólo hay basura...', buzon: 'Sólo cartas', caja: 'Está vacía', calabaza: 'Es una calabaza común' };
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
