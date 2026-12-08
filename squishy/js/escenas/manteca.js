// =====================================================================
// NIVEL 3 · MANTECA DERRETIDA · "Untar tostadas"
// La Manteca embrujada arruinó el desayuno. Hay que FROTAR cada tostada
// con el dedo para untarla con manteca mágica antes de que se enfríe.
// La Manteca escupe baba violeta: donde cae, hay que volver a untar.
// Cada tostada lista sale volando hacia la Manteca y llena un corazón.
// =====================================================================
// pincel: qué tan ancho unta el dedo (en las últimas, el cuchillo es más finito)
const RONDAS_MANTECA = [
  { tiempo: 11, gotas: 0, pincel: 52 },
  { tiempo: 10, gotas: 1, pincel: 52 },
  { tiempo: 9.5, gotas: 2, pincel: 52 },
  { tiempo: 9, gotas: 3, pincel: 52 },
  { tiempo: 8.5, gotas: 4, pincel: 52 },
  { tiempo: 10, gotas: 3, pincel: 42 },
  { tiempo: 10, gotas: 4, pincel: 40 },
  { tiempo: 10.5, gotas: 5, pincel: 38 },
];
const META_UNTADA = 0.8;   // cuánto hay que untar (0 a 1)
const T_TOSTADA = 560;     // tamaño del dibujo de la tostada
const CELDA = 20;          // la tostada se divide en cuadraditos para medir cuánto se untó

class EscenaManteca extends EscenaNivel {
  constructor() { super('manteca'); }

  create() {
    this.montar({ nivelId: 'manteca', numero: 3, corazones: 8 });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.globo.cont.setPosition(W * 0.55, H * 0.315);

    // ----- La Manteca embrujada (arriba, va y viene) -----
    this.mantecaY = H * 0.47;
    this.squishy = new Squishy(this, W / 2, this.mantecaY, 'manteca_halloween', 0.62);
    this.squishy.habilitado = false;
    const img = this.squishy.img;
    this.vaivien = this.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 4200, repeat: -1, onUpdate: (tw) => { img.x = W / 2 + Math.sin(tw.getValue()) * W * 0.22; } });

    // ----- La tostada -----
    this.tx = W * 0.55; this.ty = H * 0.7;
    this.prepararDibujos();
    this.capa = this.textures.createCanvas('capa_manteca_' + Date.now(), T_TOSTADA, T_TOSTADA);
    this.events.once('shutdown', () => this.textures.remove(this.capa.key));
    this.tostada = this.add.container(this.tx, this.ty).setDepth(5);
    this.imgPan = this.add.image(0, 0, 'tostada').setDepth(5);
    this.imgCapa = this.add.image(0, 0, this.capa.key);
    this.frio = this.add.image(0, 0, 'tostada').setTint(0x8fd0ff).setAlpha(0);
    this.tostada.add([this.imgPan, this.imgCapa, this.frio]);

    // ----- Barras: cuánto untaste y el termómetro -----
    this.gBarras = this.add.graphics().setDepth(6);
    this.etiqueta = this.add.text(this.tx, this.ty + T_TOSTADA / 2 + 80, 'untada', estiloTexto(38)).setOrigin(0.5).setDepth(6);

    this.ultimo = null;
    this.input.on('pointerdown', (p) => { Sonido.despertar(); this.ultimo = null; this.untar(p); });
    this.input.on('pointermove', (p) => { if (p.isDown) this.untar(p); });
    this.input.on('pointerup', () => { this.ultimo = null; });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.time.delayedCall(400, () => this.globo.decir('¡Frotá la tostada para\nuntarla con manteca\nantes de que se enfríe!', 3800));
    this.nuevaTostada(true);
  }

  // ---------- Dibujos de la tostada ----------
  prepararDibujos() {
    const T = T_TOSTADA;
    const forma = new Path2D();
    forma.moveTo(70, 250);
    forma.bezierCurveTo(10, 70, 200, 20, 280, 95);
    forma.bezierCurveTo(360, 20, 550, 70, 490, 250);
    forma.lineTo(490, 480); forma.quadraticCurveTo(490, 530, 440, 530);
    forma.lineTo(120, 530); forma.quadraticCurveTo(70, 530, 70, 480);
    forma.closePath();
    this.formaMiga = new Path2D();
    this.formaMiga.addPath(forma, new DOMMatrix().translate(280, 300).scale(0.85).translate(-280, -300));

    if (!this.textures.exists('tostada')) {
      const tex = this.textures.createCanvas('tostada', T, T);
      const c = tex.getContext();
      c.fillStyle = '#b8692a'; c.fill(forma);
      c.lineWidth = 8; c.strokeStyle = '#7a3e12'; c.stroke(forma);
      const g = c.createRadialGradient(240, 240, 40, 280, 300, 300);
      g.addColorStop(0, '#fbe3b0'); g.addColorStop(1, '#e8b876');
      c.fillStyle = g; c.fill(this.formaMiga);
      c.fillStyle = 'rgba(190,120,60,0.35)';
      for (let k = 0; k < 40; k++) { c.beginPath(); c.arc(120 + Math.random() * 320, 140 + Math.random() * 340, 3 + Math.random() * 4, 0, Math.PI * 2); c.fill(); }
      tex.refresh();
    }
    // Cuadraditos que están adentro de la miga
    this.celdas = [];
    const ctx = this.textures.get('tostada').getSourceImage().getContext('2d');
    for (let y = CELDA / 2; y < T; y += CELDA) for (let x = CELDA / 2; x < T; x += CELDA) {
      if (ctx.isPointInPath(this.formaMiga, x, y)) this.celdas.push({ x, y, ok: false });
    }
  }

  // ---------- Rondas ----------
  nuevaTostada(primera = false) {
    const r = RONDAS_MANTECA[this.ronda];
    this.pincel = r.pincel;
    if (this.ronda === 5) this.time.delayedCall(500, () => this.globo.decir('¡Ahora el cuchillo\nes más finito!\nFrotá bien', 2200));
    const c = this.capa.getContext();
    c.clearRect(0, 0, T_TOSTADA, T_TOSTADA); this.capa.refresh();
    this.celdas.forEach((q) => { q.ok = false; });
    this.untada = 0;
    this.tiempo = r.tiempo * dif().tiempo; this.restante = this.tiempo;
    this.gotasPendientes = [];
    for (let k = 0; k < r.gotas; k++) this.gotasPendientes.push(this.tiempo * (0.85 - (k + 0.5) * 0.7 / r.gotas));
    this.frio.setAlpha(0);
    this.tostada.setAlpha(1).setScale(1).setAngle(0);
    this.tostada.x = this.W + 400;
    this.ocupado = true;
    this.tweens.add({ targets: this.tostada, x: this.tx, duration: 450, ease: 'Back.Out', onComplete: () => { this.ocupado = false; } });
    if (!primera) Sonido.plop();
  }

  aCanvas(p) { return { x: p.x - (this.tostada.x - T_TOSTADA / 2), y: p.y - (this.tostada.y - T_TOSTADA / 2) }; }

  untar(p) {
    if (this.ocupado || this.ganado) return;
    const q = this.aCanvas(p);
    if (q.x < -40 || q.y < -40 || q.x > T_TOSTADA + 40 || q.y > T_TOSTADA + 40) { this.ultimo = null; return; }
    const desde = this.ultimo || q;
    const d = Phaser.Math.Distance.Between(desde.x, desde.y, q.x, q.y);
    const pasos = Math.max(1, Math.ceil(d / 12));
    const c = this.capa.getContext();
    c.save(); c.clip(this.formaMiga);
    for (let k = 1; k <= pasos; k++) {
      const x = desde.x + (q.x - desde.x) * (k / pasos), y = desde.y + (q.y - desde.y) * (k / pasos);
      const PINCEL = this.pincel;
      const g = c.createRadialGradient(x - 10, y - 10, 4, x, y, PINCEL);
      g.addColorStop(0, '#fff6c4'); g.addColorStop(0.5, '#ffe37a'); g.addColorStop(1, 'rgba(255,214,70,0.85)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, PINCEL, 0, Math.PI * 2); c.fill();
      for (const cel of this.celdas) if (!cel.ok && (cel.x - x) ** 2 + (cel.y - y) ** 2 < (PINCEL * 0.9) ** 2) cel.ok = true;
    }
    c.restore();
    this.capa.refresh();
    this.ultimo = q;
    const antes = this.untada;
    this.untada = this.celdas.filter((x) => x.ok).length / this.celdas.length;
    if (Math.floor(antes * 10) !== Math.floor(this.untada * 10)) { Vibrar.toque(); Sonido.tono({ tipo: 'triangle', de: 300 + this.untada * 500, dur: 0.06, vol: 0.08 }); }
    if (this.untada >= META_UNTADA) this.tostadaLista();
  }

  escupir() {
    // la Manteca escupe una gota de baba violeta a la tostada
    const s = this.squishy;
    s.sacudir(0.6); Sonido.buu();
    let destino;
    do { destino = { x: Phaser.Math.Between(110, 450), y: Phaser.Math.Between(150, 480) }; }
    while (!this.capa.getContext().isPointInPath(this.formaMiga, destino.x, destino.y));
    const gota = this.add.circle(s.img.x, s.img.y - 90, 26, 0x8b3fd0).setStrokeStyle(5, 0x4f1a82).setDepth(8);
    const fx = this.tostada.x - T_TOSTADA / 2 + destino.x, fy = this.tostada.y - T_TOSTADA / 2 + destino.y;
    this.tweens.add({ targets: gota, x: fx, duration: 520, ease: 'Linear' });
    this.tweens.add({ targets: gota, y: { from: gota.y, to: fy }, duration: 520, ease: 'Back.In', onComplete: () => { gota.destroy(); this.mancha(destino.x, destino.y); } });
  }

  mancha(x, y) {
    if (this.ocupado || this.ganado) return;
    const c = this.capa.getContext();
    c.save(); c.clip(this.formaMiga);
    c.fillStyle = '#8b3fd0'; c.strokeStyle = '#4f1a82'; c.lineWidth = 6;
    c.beginPath();
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 2, r = 62 + (k % 2 ? 14 : -6);
      k ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(x - 18, y - 20, 16, 8, -0.5, 0, Math.PI * 2); c.fill();
    c.restore();
    this.capa.refresh();
    for (const cel of this.celdas) if ((cel.x - x) ** 2 + (cel.y - y) ** 2 < 70 * 70) cel.ok = false;
    this.untada = this.celdas.filter((q) => q.ok).length / this.celdas.length;
    Sonido.plop(); Vibrar.v(60);
    this.tweens.add({ targets: this.tostada, scaleX: 1.05, scaleY: 0.95, duration: 80, yoyo: true });
  }

  actualizar(dt) {
    this.dibujarBarras();
    if (this.ocupado || this.ganado) return;
    this.restante -= dt;
    // gotas de baba programadas
    while (this.gotasPendientes.length && this.restante <= this.gotasPendientes[0]) { this.gotasPendientes.shift(); this.escupir(); }
    // se va enfriando
    const enfriado = 1 - this.restante / this.tiempo;
    this.frio.setAlpha(Math.max(0, (enfriado - 0.45) * 0.9));
    if (this.restante < 2.5 && !this.avisoRapido) { this.avisoRapido = true; this.globo.decir('¡Rápido, que se enfría!', 1500); }
    if (this.restante <= 0) this.seEnfrio();
  }

  dibujarBarras() {
    const g = this.gBarras;
    g.clear();
    if (this.ganado) return;
    // barra de untada (con la meta marcada)
    const x0 = this.tx - 260, y = this.ty + T_TOSTADA / 2 + 22, w = 520, h = 34;
    g.fillStyle(0x2a0f4f, 1); g.fillRoundedRect(x0 - 6, y - 6, w + 12, h + 12, 20);
    g.fillStyle(0x4a3070, 1); g.fillRoundedRect(x0, y, w, h, 16);
    const prop = Math.min(1, this.untada / META_UNTADA);
    if (prop > 0) { g.fillStyle(prop >= 1 ? 0x7dff9a : 0xffe14d, 1); g.fillRoundedRect(x0, y, Math.max(32, w * prop), h, 16); }
    // termómetro (a la derecha de la tostada)
    const tx = Math.min(this.W - 40, this.tx + T_TOSTADA / 2 + 40), ty0 = this.ty + 220, ty1 = this.ty - 220;
    const calor = Math.max(0, this.restante / this.tiempo);
    g.fillStyle(0x2a0f4f, 1); g.fillRoundedRect(tx - 26, ty1 - 6, 52, ty0 - ty1 + 12, 26);
    g.fillStyle(0x4a3070, 1); g.fillRoundedRect(tx - 20, ty1, 40, ty0 - ty1, 20);
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0x6ec8ff), Phaser.Display.Color.ValueToColor(0xff6b3a), 100, Math.round(calor * 100));
    g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b), 1);
    const hh = (ty0 - ty1) * calor;
    if (hh > 2) g.fillRoundedRect(tx - 20, ty0 - hh, 40, hh, 20);
    g.fillCircle(tx, ty0 + 20, 34);
  }

  tostadaLista() {
    this.ocupado = true;
    this.avisoRapido = false;
    Sonido.soltar(); Vibrar.soltar();
    brillitos(this, this.tostada.x, this.tostada.y, 18, [0xffe14d, 0xffffff, 0xfff3b0]);
    const s = this.squishy;
    // ¡la tostada vuela hacia la Manteca!
    this.tweens.add({
      targets: this.tostada, x: s.img.x, y: s.img.y - 100, scale: 0.25, angle: 360, duration: 550, ease: 'Quad.In',
      onComplete: () => {
        this.tostada.setAlpha(0);
        s.sacudir(1.2); Sonido.risaMalvada();
        brillitos(this, s.img.x, s.img.y - 100, 20);
        this.tostada.y = this.ty;
        const completo = this.llenarCorazon();
        this.ronda++;
        if (completo) { this.transformar(); return; }
        this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Mmm, qué rica!', '¡Bien untada!', '¡Le diste!']), 1300);
        this.time.delayedCall(500, () => this.nuevaTostada());
      },
    });
  }

  seEnfrio() {
    this.ocupado = true;
    this.avisoRapido = false;
    this.frio.setAlpha(0.8);
    Sonido.buu(); Vibrar.v([80, 50, 80]);
    this.fallo('¡Se enfrió!\nFrotá más rápido');
    this.tweens.add({
      targets: this.tostada, x: -400, angle: -20, duration: 500, ease: 'Back.In',
      onComplete: () => { this.tostada.y = this.ty; this.nuevaTostada(); },
    });
  }

  transformar() {
    if (this.vaivien) this.vaivien.stop();
    this.gBarras.clear();
    this.etiqueta.setVisible(false);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 1.1 });
  }
}
