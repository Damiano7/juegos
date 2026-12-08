// =====================================================================
// NIVEL 14 · GALLETITA · "Rompecabezas"
// La Reina Chicle rompió a la Galletita. Hay que arrastrar cada pedazo a
// su lugar (se ve la sombra de dónde va). Si lo soltás cerca, encaja solo.
// Desde la tercera, algunos pedazos vienen girados: tocalo (sin arrastrar)
// para girarlo, y recién encaja cuando está derecho.
// 4, 6, 6 y 9 pedazos: 4 corazones.
// =====================================================================
const RONDAS_GALLETITA = [
  { cols: 2, filas: 2, girados: 0 },
  { cols: 3, filas: 2, girados: 0 },
  { cols: 3, filas: 2, girados: 3 },
  { cols: 3, filas: 3, girados: 5 },
];
// la parte de la foto del squishy donde está la galletita (la foto mide 640 x 600)
const RECORTE_GALLETITA = { x: 100, y: 150, w: 440, h: 395 };

class EscenaGalletita extends EscenaNivel {
  constructor() { super('galletita'); }

  create() {
    this.montar({ nivelId: 'galletita', numero: 14, corazones: RONDAS_GALLETITA.length });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.globo.cont.setPosition(W * 0.55, H * 0.28);
    this.roma.spr.setVisible(false);   // los pedazos ocupan toda la parte de abajo
    this.foto = fotoSquishy(this, 'galletita_chicle');
    this.escala = Math.min(1.45, (W * 0.8) / RECORTE_GALLETITA.w);
    this.centro = { x: W / 2, y: H * 0.47 };
    // sombra de dónde va la galletita
    this.sombra = this.add.image(this.centro.x, this.centro.y, this.foto).setDepth(2).setScale(this.escala).setTint(0x1a0b3a).setAlpha(0.45);
    this.sombra.setCrop(RECORTE_GALLETITA.x, RECORTE_GALLETITA.y, RECORTE_GALLETITA.w, RECORTE_GALLETITA.h);
    // la imagen entera mide 640 x 600: la corro para que el recorte quede centrado
    this.ox = this.centro.x - (RECORTE_GALLETITA.x + RECORTE_GALLETITA.w / 2 - 320) * this.escala;
    this.oy = this.centro.y - (RECORTE_GALLETITA.y + RECORTE_GALLETITA.h / 2 - 300) * this.escala;
    this.sombra.setPosition(this.ox, this.oy);
    this.piezas = [];

    this.input.on('dragstart', (p, img) => {
      Sonido.despertar();
      const pz = img.pieza;
      if (!pz || pz.lista || this.ganado) return;
      pz.toque = { x: p.x, y: p.y, t: performance.now() };
      img.setDepth(40); this.tweens.add({ targets: img, scale: this.escala * 1.06, duration: 100 });
      this.globo.ocultar();
    });
    this.input.on('drag', (_p, img, x, y) => { if (img.pieza && !img.pieza.lista && !this.ganado) img.setPosition(x, y); });
    this.input.on('dragend', (p, img) => { if (img.pieza && !img.pieza.lista && !this.ganado) this.soltar(img.pieza, p); });
    this.time.delayedCall(400, () => this.globo.decir('¡La galletita se rompió!\nArrastrá cada pedazo\na su lugar', 2800));
    this.time.delayedCall(1200, () => this.armarRonda());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  armarRonda() {
    const W = this.W, H = this.H;
    const r = RONDAS_GALLETITA[this.ronda];
    const R = RECORTE_GALLETITA, pw = R.w / r.cols, ph = R.h / r.filas;
    this.piezas.forEach((p) => p.img.destroy());
    this.piezas = [];
    const idx = [];
    for (let f = 0; f < r.filas; f++) for (let c = 0; c < r.cols; c++) idx.push([c, f]);
    // lugares donde quedan desparramados (abajo y a los costados, sin tapar el centro)
    const lugares = [];
    const n = idx.length;
    for (let k = 0; k < n; k++) {
      const fila = Math.floor(k / 3), col = k % 3;
      lugares.push({ x: W * (0.2 + col * 0.3) + Phaser.Math.Between(-30, 30), y: H * (0.74 + fila * 0.085) + Phaser.Math.Between(-15, 15) });
    }
    Phaser.Utils.Array.Shuffle(lugares);
    const girar = Phaser.Utils.Array.Shuffle([...Array(n).keys()]).slice(0, r.girados);
    idx.forEach(([c, f], k) => {
      const cx = R.x + c * pw, cy = R.y + f * ph;
      // cada pedazo es la foto entera recortada; el origen va en el centro del pedazo
      const img = this.add.image(0, 0, this.foto).setCrop(cx, cy, pw, ph).setOrigin((cx + pw / 2) / 640, (cy + ph / 2) / 600).setScale(this.escala * 0.8).setDepth(20);
      img.setInteractive({ draggable: true, useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(cx, cy, pw, ph), hitAreaCallback: Phaser.Geom.Rectangle.Contains });
      // dónde va: el punto de la foto (cx + pw/2, cy + ph/2) en pantalla
      const destino = { x: this.ox + (cx + pw / 2 - 320) * this.escala, y: this.oy + (cy + ph / 2 - 300) * this.escala };
      const pz = { img, destino, lista: false, giro: girar.includes(k) ? Phaser.Utils.Array.GetRandom([90, 180, 270]) : 0 };
      img.pieza = pz;
      img.setAngle(pz.giro);
      img.setPosition(this.centro.x, this.centro.y);
      this.tweens.add({ targets: img, x: lugares[k].x, y: lugares[k].y, scale: this.escala * 0.8, duration: 500, delay: k * 60, ease: 'Back.Out' });
      this.piezas.push(pz);
    });
    Sonido.tono({ tipo: 'triangle', de: 300, a: 150, dur: 0.25, vol: 0.18 });
    if (r.girados && this.ronda === 2) this.time.delayedCall(700, () => this.globo.decir('¡Algunos están girados!\nTocalos para girarlos', 2600));
  }

  girar(pz) {
    pz.giro = (pz.giro + 90) % 360;
    Sonido.plop(); Vibrar.toque();
    this.tweens.add({ targets: pz.img, angle: pz.img.angle + 90, duration: 180, ease: 'Back.Out', onComplete: () => pz.img.setAngle(pz.giro) });
  }

  soltar(pz, p) {
    const img = pz.img;
    const d = Phaser.Math.Distance.Between(img.x, img.y, pz.destino.x, pz.destino.y);
    const movido = pz.toque ? Phaser.Math.Distance.Between(pz.toque.x, pz.toque.y, p.x, p.y) : 99;
    if (movido < 20) {   // fue un toquecito: en las rondas con pedazos girados, gira
      img.setScale(this.escala * 0.8).setDepth(20);
      if (RONDAS_GALLETITA[this.ronda].girados) this.girar(pz);
      return;
    }
    if (d < 90 && pz.giro === 0) {
      pz.lista = true;
      img.disableInteractive();
      this.tweens.add({ targets: img, x: pz.destino.x, y: pz.destino.y, scale: this.escala, duration: 150, ease: 'Quad.Out' });
      img.setDepth(10);
      Sonido.tono({ tipo: 'triangle', de: 880, a: 1320, dur: 0.1, vol: 0.18 }); Vibrar.toque();
      brillitos(this, pz.destino.x, pz.destino.y, 6, [0xffe14d, 0xffffff]);
      if (this.piezas.every((x) => x.lista)) this.rondaLista();
      return;
    }
    img.setScale(this.escala * 0.8).setDepth(20);
    if (d < 90) { this.fallo('¡Está girado!\nTocalo para girarlo'); Sonido.buu(); }
    else if (d < 200) { this.fallo(); Sonido.buu(); }   // lo soltó en otro lugar de la galletita
  }

  rondaLista() {
    this.ronda++;
    Sonido.soltar(); Vibrar.soltar();
    brillitos(this, this.centro.x, this.centro.y, 24);
    const completo = this.llenarCorazon();
    this.piezas.forEach((p) => this.tweens.add({ targets: p.img, scale: this.escala * 1.08, duration: 150, yoyo: true }));
    if (completo) { this.time.delayedCall(700, () => this.transformar()); return; }
    this.globo.decir(['¡Entera!', '¡Uy! ¡Se volvió\na romper!', '¡Muy bien!'][Math.min(this.ronda - 1, 2)], 1600);
    this.time.delayedCall(1500, () => { sacudirPantalla(this, 300, 10); this.armarRonda(); });
  }

  transformar() {
    this.piezas.forEach((p) => p.img.setVisible(false));
    this.sombra.setVisible(false);
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    // el squishy vivo aparece justo donde estaba la foto armada
    this.squishy = new Squishy(this, this.ox, this.oy + (540 - 300) * this.escala, 'galletita_chicle', this.escala);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1.05 });
  }
}
