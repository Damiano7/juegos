// =====================================================================
// NIVEL 11 · CUPCAKE · "La receta" (memoria + arrastrar)
// El Cupcake pegajoso muestra su receta: los adornos que quiere, en orden.
// Después la receta se tapa y hay que arrastrar los adornos de la bandeja
// al cupcake EN EL MISMO ORDEN. Si te equivocás, te la vuelve a mostrar.
// Cada receta completa llena un corazón; cada vez son más adornos.
// =====================================================================
const RONDAS_CUPCAKE = [3, 4, 4, 5, 5, 6];   // cuántos adornos pide cada receta
const ADORNOS_CUPCAKE = ['cereza', 'frutilla', 'estrella', 'corazon', 'vela', 'chocolate'];

class EscenaCupcake extends EscenaNivel {
  constructor() { super('cupcake'); }

  create() {
    this.montar({ nivelId: 'cupcake', numero: 11, corazones: RONDAS_CUPCAKE.length });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.crearTexturas();
    this.globo.cont.setPosition(W * 0.55, H * 0.43);

    // el cupcake
    this.baseY = H * 0.62;
    this.squishy = new Squishy(this, W / 2, this.baseY, 'cupcake_chicle', 0.78);
    this.squishy.habilitado = false;
    this.puestos = [];   // adornos que ya tiene encima

    // la tarjeta de la receta (arriba)
    this.tarjeta = this.add.container(W / 2, H * 0.3).setDepth(20);

    // la bandeja (abajo)
    const g = this.add.graphics().setDepth(5);
    this.gBandeja = g;
    g.fillStyle(0x7a4a2b, 1); g.fillRoundedRect(W * 0.32, H * 0.75, W * 0.66, H * 0.2, 40);
    g.fillStyle(0xb98a5b, 1); g.fillRoundedRect(W * 0.32 + 16, H * 0.75 + 16, W * 0.66 - 32, H * 0.2 - 32, 30);
    this.bandeja = [];
    const lugares = [[0.43, 0.8], [0.65, 0.8], [0.87, 0.8], [0.43, 0.9], [0.65, 0.9], [0.87, 0.9]];
    this.lugaresBandeja = lugares.map(([fx, fy]) => ({ x: W * fx, y: H * fy }));
    ADORNOS_CUPCAKE.forEach((a, i) => {
      const img = this.add.image(0, 0, 'adorno_' + a).setDepth(30).setInteractive({ draggable: true, useHandCursor: true });
      const item = { a, img, i };
      img.item = item;
      this.bandeja.push(item);
    });
    this.acomodarBandeja(false);

    this.input.on('dragstart', (_p, img) => {
      Sonido.despertar();
      if (!this.armando || this.ganado) return;
      img.setScale(1.25).setDepth(40); Sonido.plop(); this.globo.ocultar();
    });
    this.input.on('drag', (_p, img, x, y) => { if (this.armando && !this.ganado) img.setPosition(x, y); });
    this.input.on('dragend', (_p, img) => { if (this.armando && !this.ganado) this.soltar(img.item); });

    this.time.delayedCall(400, () => this.globo.decir('¡Mirá la receta y\nponé los adornos\nen el mismo orden!', 2800));
    this.time.delayedCall(2600, () => this.nuevaReceta());
  }

  estrellas() { return this.fallos <= 1 ? 3 : this.fallos <= 4 ? 2 : 1; }

  // ---------- Dibujos de los adornos ----------
  crearTexturas() {
    if (this.textures.exists('adorno_cereza')) return;
    const dibujar = (clave, fn) => { const g = this.make.graphics({ x: 0, y: 0 }, false); fn(g); g.generateTexture(clave, 140, 140); g.destroy(); };
    dibujar('adorno_cereza', (g) => {
      g.lineStyle(8, 0x3f6a1a, 1); g.beginPath(); g.moveTo(70, 70); g.lineTo(88, 18); g.strokePath();
      g.fillStyle(0x8a0f2a, 1); g.fillCircle(66, 86, 42); g.fillStyle(0xff2d55, 1); g.fillCircle(66, 84, 37);
      g.fillStyle(0xffffff, 0.7); g.fillCircle(52, 70, 10);
    });
    dibujar('adorno_frutilla', (g) => {
      g.fillStyle(0xa3122e, 1); g.fillTriangle(22, 48, 118, 48, 70, 132); g.fillCircle(46, 54, 26); g.fillCircle(94, 54, 26);
      g.fillStyle(0xff3d5a, 1); g.fillTriangle(30, 50, 110, 50, 70, 122); g.fillCircle(48, 56, 22); g.fillCircle(92, 56, 22);
      g.fillStyle(0xffe14d, 1); for (const [x, y] of [[55, 70], [85, 70], [70, 90], [60, 104], [80, 104], [70, 60]]) g.fillCircle(x, y, 3.5);
      g.fillStyle(0x3f8a2a, 1); g.fillTriangle(40, 38, 100, 38, 70, 56); g.fillTriangle(52, 20, 70, 44, 88, 20);
    });
    dibujar('adorno_estrella', (g) => {
      const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 26 : 60; pts.push({ x: 70 + Math.cos(a) * r, y: 74 + Math.sin(a) * r }); }
      g.fillStyle(0xa07800, 1); g.fillPoints(pts.map((p) => ({ x: p.x + 3, y: p.y + 4 })), true);
      g.fillStyle(0xffe14d, 1); g.fillPoints(pts, true);
      g.fillStyle(0xffffff, 0.6); g.fillCircle(60, 62, 8);
    });
    dibujar('adorno_corazon', (g) => {
      const corazon = (c, dx, dy, s) => { g.fillStyle(c, 1); g.fillCircle(50 + dx, 58 + dy, 26 * s); g.fillCircle(90 + dx, 58 + dy, 26 * s); g.fillTriangle(26 + dx, 66 + dy, 114 + dx, 66 + dy, 70 + dx, 118 + dy); };
      corazon(0xa33a6a, 2, 4, 1); corazon(0xff7eb6, 0, 0, 1);
      g.fillStyle(0xffffff, 0.6); g.fillCircle(46, 50, 8);
    });
    dibujar('adorno_vela', (g) => {
      g.fillStyle(0x7fd3ee, 1); g.fillRoundedRect(56, 44, 28, 90, 8);
      g.fillStyle(0xffffff, 1); for (let y = 52; y < 130; y += 22) g.fillRect(56, y, 28, 8);
      g.fillStyle(0xff8a1e, 1); g.fillEllipse(70, 26, 26, 40); g.fillStyle(0xffe14d, 1); g.fillEllipse(70, 30, 14, 24);
    });
    dibujar('adorno_chocolate', (g) => {
      g.fillStyle(0x3a1f0c, 1); g.fillRoundedRect(22, 36, 100, 80, 14);
      g.fillStyle(0x6b3f1f, 1); g.fillRoundedRect(18, 30, 100, 80, 14);
      g.lineStyle(5, 0x4a2a12, 1); g.lineBetween(51, 34, 51, 106); g.lineBetween(85, 34, 85, 106); g.lineBetween(22, 70, 114, 70);
      g.fillStyle(0xffffff, 0.25); g.fillRect(26, 38, 18, 8);
    });
  }

  acomodarBandeja(animar = true) {
    const lugares = Phaser.Utils.Array.Shuffle([...this.lugaresBandeja]);
    this.bandeja.forEach((it, k) => {
      it.casa = lugares[k];
      it.img.setScale(1).setDepth(30).setAngle(0);
      if (animar) this.tweens.add({ targets: it.img, x: it.casa.x, y: it.casa.y, duration: 450, ease: 'Sine.InOut' });
      else it.img.setPosition(it.casa.x, it.casa.y);
    });
  }

  // ---------- Recetas ----------
  nuevaReceta() {
    const n = RONDAS_CUPCAKE[this.ronda];
    // sin repetir el mismo adorno dos veces seguidas
    this.receta = [];
    while (this.receta.length < n) {
      const a = Phaser.Utils.Array.GetRandom(ADORNOS_CUPCAKE);
      if (a !== this.receta[this.receta.length - 1]) this.receta.push(a);
    }
    this.mostrarReceta();
  }

  mostrarReceta() {
    const W = this.W;
    this.armando = false;
    this.paso = 0;
    this.tarjeta.removeAll(true);
    const n = this.receta.length, sep = Math.min(150, (W - 160) / n), ancho = sep * n + 60;
    const g = this.add.graphics();
    g.fillStyle(0x2a0f4f, 0.35); g.fillRoundedRect(-ancho / 2 + 8, -95 + 10, ancho, 190, 40);
    g.fillStyle(0xfff6e0, 1); g.fillRoundedRect(-ancho / 2, -95, ancho, 190, 40);
    g.lineStyle(6, 0xd9a46a, 1); g.strokeRoundedRect(-ancho / 2, -95, ancho, 190, 40);
    this.tarjeta.add(g);
    this.casillas = this.receta.map((a, k) => {
      const x = -((n - 1) * sep) / 2 + k * sep;
      const num = this.add.text(x, -72, String(k + 1), estiloTexto(30, '#a07850', '#fff6e0')).setOrigin(0.5);
      const img = this.add.image(x, 12, 'adorno_' + a).setScale(0);
      const tapa = this.add.text(x, 12, '?', estiloTexto(80, '#d9a46a', '#fff6e0')).setOrigin(0.5).setAlpha(0);
      this.tarjeta.add([num, img, tapa]);
      return { x, img, tapa };
    });
    // los adornos aparecen de a uno, con su sonido
    const ms = Math.max(550, 900 - this.ronda * 50) * dif().tiempo;
    this.casillas.forEach((c, k) => this.time.delayedCall(300 + k * ms, () => {
      this.tweens.add({ targets: c.img, scale: 0.9, duration: 250, ease: 'Back.Out' });
      Sonido.tono({ tipo: 'triangle', de: 600 + k * 90, dur: 0.15, vol: 0.18 });
    }));
    // después se tapan
    this.time.delayedCall(300 + n * ms + 900, () => {
      this.casillas.forEach((c) => { this.tweens.add({ targets: c.img, scale: 0, duration: 200 }); this.tweens.add({ targets: c.tapa, alpha: 1, duration: 250 }); });
      Sonido.buu();
      this.globo.decir('¡Ahora vos!\nEn el mismo orden', 1500);
      this.armando = true;
    });
  }

  // ---------- Arrastrar ----------
  soltar(it) {
    const s = this.squishy.img;
    const cx = s.x, cy = s.y - 200 * s.scaleY;
    const cerca = Phaser.Math.Distance.Between(it.img.x, it.img.y, cx, cy) < 260;
    if (!cerca) { this.volverABandeja(it); return; }
    if (it.a !== this.receta[this.paso]) { this.equivocado(it); return; }
    // ¡correcto! una copia queda pegada en el cupcake y el original vuelve a la bandeja
    const k = this.paso;
    const pos = [[0, -340], [-120, -270], [120, -270], [-60, -190], [70, -180], [0, -260]][k % 6];
    const pegado = this.add.image(it.img.x, it.img.y, 'adorno_' + it.a).setDepth(15).setScale(1.2);
    this.tweens.add({ targets: pegado, x: s.x + pos[0] * s.scaleX, y: s.y + pos[1] * s.scaleY, scale: 0.8, duration: 220, ease: 'Back.Out' });
    this.puestos.push(pegado);
    it.img.setPosition(it.casa.x, it.casa.y).setScale(0).setDepth(30);
    this.tweens.add({ targets: it.img, scale: 1, duration: 250, ease: 'Back.Out' });
    const c = this.casillas[k];
    c.tapa.setAlpha(0); c.img.setScale(0.9);
    Sonido.plop(); Vibrar.toque();
    this.squishy.sacudir(0.5);
    brillitos(this, s.x + pos[0] * s.scaleX, s.y + pos[1] * s.scaleY, 8);
    this.paso++;
    if (this.paso >= this.receta.length) this.recetaLista();
  }

  volverABandeja(it) {
    this.tweens.add({ targets: it.img, x: it.casa.x, y: it.casa.y, scale: 1, duration: 300, ease: 'Back.Out', onComplete: () => it.img.setDepth(30) });
  }

  equivocado(it) {
    this.armando = false;
    this.volverABandeja(it);
    this.fallo('¡Ese no iba ahí!\nTe la muestro de nuevo');
    Sonido.risaMalvada(); Vibrar.v([80, 50, 80]);
    this.squishy.sacudir(1);
    this.time.delayedCall(1900, () => { this.limpiarCupcake(); this.mostrarReceta(); });
  }

  limpiarCupcake() {
    this.puestos.forEach((p) => this.tweens.add({ targets: p, alpha: 0, y: p.y + 60, duration: 300, onComplete: () => p.destroy() }));
    this.puestos = [];
  }

  recetaLista() {
    this.armando = false;
    this.ronda++;
    const completo = this.llenarCorazon();
    Sonido.soltar(); Vibrar.soltar();
    this.squishy.sacudir(1.2);
    if (completo) { this.time.delayedCall(500, () => this.transformar()); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Qué rico!', '¡Receta perfecta!', '¡Mmm!']), 1300);
    this.time.delayedCall(1300, () => {
      this.limpiarCupcake();
      if (this.ronda >= 3) this.acomodarBandeja(true);
      if (this.ronda === 3) this.globo.decir('¡Ahora la bandeja\nse mezcla! Mirá bien', 1800);
      this.time.delayedCall(600, () => this.nuevaReceta());
    });
  }

  transformar() {
    this.tarjeta.setVisible(false);
    this.limpiarCupcake();
    this.bandeja.forEach((it) => this.tweens.add({ targets: it.img, alpha: 0, duration: 300 }));
    this.tweens.add({ targets: this.gBandeja, alpha: 0, duration: 300 });
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.95 });
  }
}
