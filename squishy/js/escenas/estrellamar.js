// =====================================================================
// NIVEL 22 · ESTRELLA DE MAR · "Repasar figuras"
// La Estrella de Mar pegajosa dibuja una figura punteada en la arena.
// Hay que repasarla con el dedo, desde el punto verde, sin salirse.
// Si te salís mucho, el trazo vuelve al último pedacito bien hecho.
// 5 figuras (círculo, corazón, estrella, caracol y pescado): 5 corazones.
// =====================================================================
const FIGURAS_ESTRELLA = ['circulo', 'corazon', 'estrella', 'caracol', 'pescado'];
const TOLERANCIA_TRAZO = 85;   // cuánto te podés alejar de la línea (px)

class EscenaEstrellamar extends EscenaNivel {
  constructor() { super('estrellamar'); }

  create() {
    this.montar({ nivelId: 'estrellamar', numero: 22, corazones: FIGURAS_ESTRELLA.length });
    const W = this.W, H = this.H;
    this.ronda = 0;
    this.roma.spr.setVisible(false);
    this.globo.cont.setPosition(W * 0.5, H * 0.92);
    this.centro = { x: W / 2, y: H * 0.56 };
    this.radio = Math.min(W * 0.38, H * 0.24);
    this.gGuia = this.add.graphics().setDepth(5);
    this.gTrazo = this.add.graphics().setDepth(6);
    this.marca = this.add.circle(0, 0, 36, 0x7dff9a).setStrokeStyle(8, 0xffffff).setDepth(7);
    this.tweens.add({ targets: this.marca, scale: 1.25, duration: 450, yoyo: true, repeat: -1 });
    this.estrellita = this.add.image(W * 0.86, H * 0.3, fotoSquishy(this, 'estrellamar_chicle')).setOrigin(...ORIGEN_SQUISHY).setScale(0.26).setDepth(8);
    this.tweens.add({ targets: this.estrellita, angle: { from: -8, to: 8 }, duration: 700, yoyo: true, repeat: -1 });

    this.input.on('pointerdown', (p) => this.empezar(p));
    this.input.on('pointermove', (p) => { if (p.isDown && this.trazando) this.seguir(p); });
    this.input.on('pointerup', () => { this.trazando = false; });
    this.time.delayedCall(400, () => this.globo.decir('¡Repasá la figura con el\ndedo, desde el punto verde!', 2800));
    this.time.delayedCall(600, () => this.nuevaFigura());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 6 ? 2 : 1; }

  // ---------- Las figuras (como una lista de puntos) ----------
  puntosFigura(nombre) {
    const { x: cx, y: cy } = this.centro, R = this.radio;
    const pts = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      let x, y;
      if (nombre === 'circulo') { const a = -Math.PI / 2 + t * Math.PI * 2; x = Math.cos(a); y = Math.sin(a); }
      else if (nombre === 'corazon') {
        const a = t * Math.PI * 2;
        x = 16 * Math.sin(a) ** 3 / 17; y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
      } else if (nombre === 'estrella') {
        // 5 puntas: se recorre de punta a valle con líneas rectas
        const k = t * 10, i0 = Math.floor(k) % 10, f = k - Math.floor(k);
        const p = (j) => { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 0.42 : 1; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; };
        const a = p(i0), b = p((i0 + 1) % 10);
        x = a.x + (b.x - a.x) * f; y = a.y + (b.y - a.y) * f;
      } else if (nombre === 'caracol') {
        const a = t * Math.PI * 4.2, r = 0.12 + t * 0.88;
        x = Math.cos(a) * r; y = Math.sin(a) * r;
      } else {
        // pescado: cuerpo ovalado (empieza abajo a la izquierda, pasa por la nariz) y la colita
        if (t < 0.75) { const a = (Math.PI - 0.5) - (t / 0.75) * (2 * Math.PI - 1); x = 0.15 + Math.cos(a) * 0.75; y = Math.sin(a) * 0.5; }
        else {
          const cola = [[-0.508, -0.24], [-1.0, -0.5], [-1.0, 0.5], [-0.508, 0.24]];
          const u = ((t - 0.75) / 0.25) * 3, i1 = Math.min(2, Math.floor(u)), fr = u - i1;
          x = cola[i1][0] + (cola[i1 + 1][0] - cola[i1][0]) * fr; y = cola[i1][1] + (cola[i1 + 1][1] - cola[i1][1]) * fr;
        }
      }
      pts.push({ x: cx + x * R, y: cy + y * R });
    }
    // puntos parejos (cada ~12 px), así el avance es igual en toda la figura
    const parejos = [pts[0]];
    for (const q of pts) { const u = parejos[parejos.length - 1]; const d = Phaser.Math.Distance.Between(u.x, u.y, q.x, q.y); if (d >= 12) { const n = Math.floor(d / 12); for (let k = 1; k <= n; k++) parejos.push({ x: u.x + (q.x - u.x) * k / n, y: u.y + (q.y - u.y) * k / n }); } }
    return parejos;
  }

  nuevaFigura() {
    this.puntos = this.puntosFigura(FIGURAS_ESTRELLA[this.ronda]);
    this.avance = 0;          // hasta qué punto llegaste
    this.seguro = 0;          // último pedacito guardado
    this.trazando = false;
    this.listo = false;
    this.dibujar();
    const p0 = this.puntos[0];
    this.marca.setPosition(p0.x, p0.y).setVisible(true);
    this.squishyHabla();
  }

  squishyHabla() {
    const nombres = { circulo: 'un círculo', corazon: 'un corazón', estrella: 'una estrella', caracol: 'un caracol', pescado: 'un pescado' };
    this.time.delayedCall(this.ronda ? 200 : 3200, () => { if (!this.ganado) this.globo.decir('¡Ahora ' + nombres[FIGURAS_ESTRELLA[this.ronda]] + '!', 1500); });
  }

  dibujar() {
    const g = this.gGuia, t = this.gTrazo, P = this.puntos;
    g.clear(); t.clear();
    // la guía punteada
    for (let i = 0; i < P.length; i += 3) { g.fillStyle(0xffffff, 0.85); g.fillCircle(P[i].x, P[i].y, 9); }
    // flechita del sentido al principio
    const a = P[0], b = P[Math.min(6, P.length - 1)];
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    g.fillStyle(0x7dff9a, 1); g.fillTriangle(b.x + Math.cos(ang) * 30, b.y + Math.sin(ang) * 30, b.x + Math.cos(ang + 2.4) * 22, b.y + Math.sin(ang + 2.4) * 22, b.x + Math.cos(ang - 2.4) * 22, b.y + Math.sin(ang - 2.4) * 22);
    // lo que ya repasaste
    if (this.avance > 0) {
      t.lineStyle(30, 0xffe14d, 0.35); t.strokePoints(P.slice(0, this.avance + 1), false);
      t.lineStyle(16, 0xffe14d, 1); t.strokePoints(P.slice(0, this.avance + 1), false);
    }
  }

  // ---------- Repasar ----------
  empezar(p) {
    Sonido.despertar();
    if (this.ganado || this.listo) return;
    // se arranca desde donde te quedaste (o desde el punto verde)
    const q = this.puntos[this.avance];
    if (Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) < 110) { this.trazando = true; this.globo.ocultar(); this.marca.setVisible(false); }
  }

  seguir(p) {
    const P = this.puntos;
    // buscar el punto de la figura más cercano, un poco más adelante de donde vas
    let mejor = -1, d = Infinity;
    for (let i = this.avance; i < Math.min(P.length, this.avance + 14); i++) {
      const dd = Phaser.Math.Distance.Between(p.x, p.y, P[i].x, P[i].y);
      if (dd < d) { d = dd; mejor = i; }
    }
    if (d > TOLERANCIA_TRAZO) {
      // ¿se salió? (lejos de todo lo que viene)
      const lejos = P.slice(this.avance, this.avance + 30).every((q) => Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) > TOLERANCIA_TRAZO + 40);
      if (lejos) this.salirse();
      return;
    }
    if (mejor > this.avance) {
      if (Math.floor(mejor / 10) !== Math.floor(this.avance / 10)) { Vibrar.v(8); Sonido.tono({ tipo: 'triangle', de: 500 + (mejor / P.length) * 700, dur: 0.05, vol: 0.1 }); }
      this.avance = mejor;
      // cada cuarto de figura queda guardado
      if (this.avance - this.seguro > P.length / 4) this.seguro = this.avance;
      this.dibujar();
      if (this.avance >= P.length - 3) this.figuraLista();
    }
  }

  salirse() {
    this.trazando = false;
    this.fallo('¡Te saliste!\nSeguí desde donde\nquedó el amarillo');
    Sonido.buu(); Vibrar.v([60, 40, 60]);
    this.avance = this.seguro;
    this.dibujar();
    const q = this.puntos[this.avance];
    this.marca.setPosition(q.x, q.y).setVisible(true);
  }

  figuraLista() {
    this.listo = true; this.trazando = false;
    Sonido.soltar(); Vibrar.soltar();
    this.puntos.forEach((q, i) => { if (i % 8 === 0) this.time.delayedCall(i * 2, () => brillitos(this, q.x, q.y, 2, [0xffe14d, 0xffffff])); });
    this.tweens.add({ targets: this.estrellita, scale: 0.32, duration: 150, yoyo: true });
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.time.delayedCall(800, () => this.transformar()); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Qué lindo dibujo!', '¡Perfecto!', '¡Muy bien!']), 1300);
    this.time.delayedCall(1500, () => this.nuevaFigura());
  }

  transformar() {
    const W = this.W, H = this.H;
    this.gGuia.clear(); this.gTrazo.clear(); this.marca.setVisible(false);
    this.estrellita.destroy();
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W / 2, H * 0.66, 'estrellamar_chicle', 0.2);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: W / 2, y: H * 0.66, escala: 0.95 });
  }
}
