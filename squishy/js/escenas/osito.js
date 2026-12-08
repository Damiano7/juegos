// =====================================================================
// NIVEL 13 · OSITO DE GOMITA · "Laberinto"
// El Osito quedó pegado al final de un laberinto de chicle. Hay que llevar
// el corazón mágico con el dedo desde la entrada hasta el Osito, sin tocar
// las paredes pegajosas: si las tocás, el corazón se pega un ratito y
// vuelve al medio del pasillo (hay que volver a agarrarlo).
// Cada laberinto es más grande; 5 corazones.
// =====================================================================
const LABERINTOS_OSITO = [[4, 5], [4, 6], [5, 7], [5, 7], [6, 8]];   // columnas, filas
const RADIO_FICHA = 24;

class EscenaOsito extends EscenaNivel {
  constructor() { super('osito'); }

  create() {
    this.montar({ nivelId: 'osito', numero: 13, corazones: LABERINTOS_OSITO.length });
    this.ronda = 0;
    this.roma.spr.setVisible(false);   // el laberinto ocupa toda la pantalla
    this.globo.cont.setPosition(this.W * 0.5, this.H * 0.9);
    this.gPared = this.add.graphics().setDepth(5);
    this.ficha = this.add.image(0, 0, 'corazon').setDepth(12).setTint(0xff3d7a).setScale(0.42);
    this.tweens.add({ targets: this.ficha, scale: 0.47, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.rastro = this.add.graphics().setDepth(6);
    this.arrastrando = false;
    this.pegada = 0;

    this.input.on('pointerdown', (p) => {
      Sonido.despertar();
      if (this.ganado || !this.lab || this.pegada > 0) return;
      if (Phaser.Math.Distance.Between(p.x, p.y, this.ficha.x, this.ficha.y) < 110) { this.arrastrando = true; this.globo.ocultar(); Vibrar.toque(); }
    });
    this.input.on('pointermove', (p) => { if (this.arrastrando && p.isDown) this.moverHacia(p.x, p.y); });
    this.input.on('pointerup', () => { this.arrastrando = false; });
    const alActualizar = (_t, dt) => { this.pegada = Math.max(0, this.pegada - dt / 1000); this.ficha.setAlpha(this.pegada > 0 ? 0.5 : 1); };
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.nuevoLaberinto();
    this.time.delayedCall(400, () => this.globo.decir('Arrastrá el corazón hasta\nel Osito sin tocar\nlas paredes de chicle', 3000));
  }

  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 8 ? 2 : 1; }

  // ---------- Armar el laberinto (algoritmo de "cavar" pasillos) ----------
  nuevoLaberinto() {
    const W = this.W, H = this.H;
    const [cols, filas] = LABERINTOS_OSITO[this.ronda];
    const arriba = H * 0.25, abajo = H * 0.86;
    const celda = Math.floor(Math.min((W * 0.9) / cols, (abajo - arriba) / filas));
    const x0 = (W - celda * cols) / 2, y0 = arriba + ((abajo - arriba) - celda * filas) / 2;
    // paredes: derecha[c][f] y abajo[c][f]
    const der = [], aba = [], visto = [];
    for (let c = 0; c < cols; c++) { der.push(Array(filas).fill(true)); aba.push(Array(filas).fill(true)); visto.push(Array(filas).fill(false)); }
    const pila = [[0, filas - 1]];
    visto[0][filas - 1] = true;
    while (pila.length) {
      const [c, f] = pila[pila.length - 1];
      const vecinos = [[c + 1, f], [c - 1, f], [c, f + 1], [c, f - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < filas && !visto[a][b]);
      if (!vecinos.length) { pila.pop(); continue; }
      const [a, b] = Phaser.Utils.Array.GetRandom(vecinos);
      if (a > c) der[c][f] = false; else if (a < c) der[a][b] = false;
      else if (b > f) aba[c][f] = false; else aba[a][b] = false;
      visto[a][b] = true;
      pila.push([a, b]);
    }
    this.lab = { cols, filas, celda, x0, y0, der, aba };
    // las paredes como segmentos (para chocar y para dibujar)
    const seg = [];
    const X = (c) => x0 + c * celda, Y = (f) => y0 + f * celda;
    seg.push([X(0), Y(0), X(cols), Y(0)], [X(0), Y(filas), X(cols), Y(filas)], [X(0), Y(0), X(0), Y(filas)], [X(cols), Y(0), X(cols), Y(filas)]);
    for (let c = 0; c < cols; c++) for (let f = 0; f < filas; f++) {
      if (der[c][f] && c < cols - 1) seg.push([X(c + 1), Y(f), X(c + 1), Y(f + 1)]);
      if (aba[c][f] && f < filas - 1) seg.push([X(c), Y(f + 1), X(c + 1), Y(f + 1)]);
    }
    this.segmentos = seg;
    this.dibujarParedes();
    // entrada abajo a la izquierda, el Osito arriba a la derecha
    this.inicio = { x: X(0) + celda / 2, y: Y(filas - 1) + celda / 2 };
    this.meta = { x: X(cols - 1) + celda / 2, y: Y(0) + celda / 2 };
    this.ficha.setPosition(this.inicio.x, this.inicio.y);
    this.seguro = { ...this.inicio };
    this.rastro.clear();
    if (this.osito) this.osito.destroy();
    this.osito = this.add.image(this.meta.x, this.meta.y + celda * 0.42, fotoSquishy(this, 'osito_chicle')).setOrigin(...ORIGEN_SQUISHY).setScale(celda / 520).setDepth(8);
    this.tweens.add({ targets: this.osito, angle: { from: -6, to: 6 }, duration: 500, yoyo: true, repeat: -1 });
    this.llegando = false;
  }

  dibujarParedes() {
    const g = this.gPared, L = this.lab;
    g.clear();
    // piso del laberinto
    g.fillStyle(0x2a0f4f, 0.55); g.fillRoundedRect(L.x0 - 20, L.y0 - 20, L.celda * L.cols + 40, L.celda * L.filas + 40, 30);
    g.fillStyle(0xfff0f8, 0.12);
    for (let c = 0; c < L.cols; c++) for (let f = 0; f < L.filas; f++) if ((c + f) % 2) g.fillRect(L.x0 + c * L.celda, L.y0 + f * L.celda, L.celda, L.celda);
    // paredes de chicle (gruesas y redondeadas)
    for (const [a, b, c, d] of this.segmentos) { g.lineStyle(26, 0xb8236f, 1); g.lineBetween(a, b, c, d); }
    for (const [a, b, c, d] of this.segmentos) { g.fillStyle(0xb8236f, 1); g.fillCircle(a, b, 13); g.fillCircle(c, d, 13); }
    for (const [a, b, c, d] of this.segmentos) { g.lineStyle(16, 0xff6fb5, 1); g.lineBetween(a, b, c, d); }
    for (const [a, b, c, d] of this.segmentos) { g.lineStyle(5, 0xffc2e0, 0.8); g.lineBetween(a, b - 3, c, d - 3); }
    // salida marcada
    g.fillStyle(0x9be58a, 0.35); g.fillCircle(this.lab.x0 + L.celda / 2, this.lab.y0 + L.celda * (L.filas - 0.5), L.celda * 0.36);
  }

  // ---------- Mover la ficha ----------
  moverHacia(x, y) {
    if (this.ganado || this.llegando || this.pegada > 0) return;
    const f = this.ficha;
    const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy);
    if (d > 260) { this.arrastrando = false; return; }   // el dedo se fue muy lejos: soltalo y volvé a agarrarlo
    const pasos = Math.max(1, Math.ceil(d / 6));
    for (let k = 1; k <= pasos; k++) {
      const px = f.x + (dx / pasos), py = f.y + (dy / pasos);
      if (this.choca(px, py)) { this.pegarse(); return; }
      f.setPosition(px, py);
      this.anotarSeguro();
    }
    this.rastro.fillStyle(0xff7eb6, 0.35); this.rastro.fillCircle(f.x, f.y, 10);
    if (Phaser.Math.Distance.Between(f.x, f.y, this.meta.x, this.meta.y) < this.lab.celda * 0.35) this.llegar();
  }

  choca(x, y) {
    const r = RADIO_FICHA + 13;   // radio de la ficha + medio ancho de la pared
    for (const [a, b, c, d] of this.segmentos) {
      const vx = c - a, vy = d - b, l2 = vx * vx + vy * vy;
      const t = Phaser.Math.Clamp(((x - a) * vx + (y - b) * vy) / l2, 0, 1);
      if ((a + vx * t - x) ** 2 + (b + vy * t - y) ** 2 < r * r) return true;
    }
    return false;
  }

  // el último lugar seguro: el centro de la celda donde está
  anotarSeguro() {
    const L = this.lab, f = this.ficha;
    const c = Phaser.Math.Clamp(Math.floor((f.x - L.x0) / L.celda), 0, L.cols - 1), fi = Phaser.Math.Clamp(Math.floor((f.y - L.y0) / L.celda), 0, L.filas - 1);
    this.seguro = { x: L.x0 + (c + 0.5) * L.celda, y: L.y0 + (fi + 0.5) * L.celda };
  }

  pegarse() {
    this.arrastrando = false;
    this.pegada = 0.8;
    this.fallo(Phaser.Utils.Array.GetRandom(['¡Se pegó al chicle!\nAgarralo de nuevo', '¡Pegajoso!\nVolvé a agarrarlo']));
    Sonido.buu(); Vibrar.v([60, 40, 60]);
    this.tweens.add({ targets: this.ficha, x: this.seguro.x, y: this.seguro.y, duration: 350, delay: 300, ease: 'Back.Out' });
  }

  llegar() {
    this.llegando = true;
    this.arrastrando = false;
    const o = this.osito;
    this.tweens.add({ targets: this.ficha, x: o.x, y: o.y - this.lab.celda * 0.4, scale: 0.2, duration: 300, onComplete: () => this.ficha.setScale(0.42) });
    Sonido.soltar(); Vibrar.soltar();
    brillitos(this, o.x, o.y - 60, 20);
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.time.delayedCall(500, () => this.transformar()); return; }
    this.globo.decir(['¡Llegaste!', '¡Bien! Ahora uno\nmás grande', '¡Qué buen camino!', '¡Falta uno!'][Math.min(this.ronda - 1, 3)], 1500);
    this.time.delayedCall(1400, () => this.nuevoLaberinto());
  }

  transformar() {
    const W = this.W, H = this.H;
    this.gPared.clear(); this.rastro.clear();
    this.ficha.setVisible(false);
    this.osito.destroy();
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, this.meta.x, this.meta.y + 100, 'osito_chicle', 0.6);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: W / 2, y: H * 0.66, escala: 1 });
  }
}
