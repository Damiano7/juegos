// =====================================================================
// NIVEL 7 · ARAÑITA BLANDITA · "Cortar la telaraña"
// La Arañita envolvió a 8 amigos en capullos colgados de su telaraña
// (de a 4 por vez). Hay que pasar el dedo por los hilos para cortarlos.
// Cuando un capullo no tiene más hilos, se cae y el amigo queda libre.
// La Arañita camina por la tela y vuelve a tejer los hilos cortados, y si
// el dedo la toca, teje uno al toque. Los capullos se hamacan, y en la
// segunda tanda se hamacan más y ella teje más rápido.
// =====================================================================
const AMIGOS_ARANA = ['bao_normal', 'dumpling_normal', 'manteca_normal', 'gatito_normal', 'murcielago_normal', 'gelatina_normal', 'bao_normal', 'dumpling_normal'];
const TANDAS_ARANA = [
  { lugares: [[0.25, 0.40], [0.75, 0.40], [0.29, 0.67], [0.71, 0.67]], hamaca: 22 },
  { lugares: [[0.5, 0.37], [0.21, 0.54], [0.79, 0.54], [0.5, 0.71]], hamaca: 48 },
];
const HILOS_ARANA = [-100, -10, 80, 170];   // ángulos de los 4 hilos de cada capullo

class EscenaArana extends EscenaNivel {
  constructor() { super('arana'); }

  create() {
    this.montar({ nivelId: 'arana', numero: 7, corazones: 8 });
    this.terminando = false;
    const W = this.W, H = this.H;
    this.centro = { x: W / 2, y: H * 0.53 };
    this.t = 0;

    // telaraña de fondo (decorado)
    const g = this.add.graphics().setDepth(1);
    g.lineStyle(3, 0xffffff, 0.22);
    const rayos = 10;
    for (let k = 0; k < rayos; k++) {
      const a = (k / rayos) * Math.PI * 2;
      g.lineBetween(this.centro.x, this.centro.y, this.centro.x + Math.cos(a) * 620, this.centro.y + Math.sin(a) * 520);
    }
    for (const r of [120, 230, 340, 450]) {
      const pts = [];
      for (let k = 0; k <= rayos; k++) { const a = (k / rayos) * Math.PI * 2; pts.push({ x: this.centro.x + Math.cos(a) * r, y: this.centro.y + Math.sin(a) * r * 0.84 }); }
      g.strokePoints(pts, false);
    }

    this.capullos = [];
    this.tanda = 0;
    this.gHilos = this.add.graphics().setDepth(6);
    this.armarTanda(0);

    // la Arañita
    this.squishy = new Squishy(this, W / 2, H * 0.3, 'arana_halloween', 0.3);
    this.squishy.habilitado = false;
    this.squishy.img.setDepth(8);
    this.destino = null; this.tejiendo = 0; this.frio = 0;

    this.previo = null;
    this.input.on('pointerdown', (p) => { Sonido.despertar(); this.previo = { x: p.x, y: p.y }; this.globo.ocultar(); });
    this.input.on('pointermove', (p) => { if (p.isDown && this.previo) { this.cortar(this.previo, p); this.previo = { x: p.x, y: p.y }; } });
    this.input.on('pointerup', () => { this.previo = null; });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    this.time.delayedCall(450, () => this.globo.decir('¡Pasá el dedo por los hilos\npara cortarlos y liberar\na tus amigos!', 3000));
  }

  // Cuelga 4 capullos nuevos de la tela
  armarTanda(n) {
    const W = this.W, H = this.H, tanda = TANDAS_ARANA[n];
    this.hamaca = tanda.hamaca;
    this.capullos = tanda.lugares.map(([fx, fy], i) => {
      const x = W * fx, y = H * fy;
      const hilos = HILOS_ARANA.map((deg) => {
        const a = Phaser.Math.DegToRad(deg + Phaser.Math.Between(-12, 12));
        return { a, x1: x + Math.cos(a) * 215, y1: y + Math.sin(a) * 205, x0: x, y0: y, cortado: false };
      });
      const amigo = this.add.image(x, y - 2, fotoSquishy(this, AMIGOS_ARANA[n * 4 + i])).setOrigin(...ORIGEN_SQUISHY).setScale(0.26).setDepth(4);  // se asoma arriba del capullo
      const capa = this.add.graphics({ x, y }).setDepth(5);
      capa.fillStyle(0xf4f0ff, 0.95); capa.fillEllipse(0, 30, 150, 110);
      capa.lineStyle(4, 0xc9c0e0, 1);
      for (let k = -2; k <= 2; k++) capa.lineBetween(-62, 22 + k * 17, 62, 36 + k * 17);
      // aparecen colgando desde arriba
      amigo.setScale(0); capa.setScale(0);
      this.tweens.add({ targets: [amigo], scale: 0.26, duration: 450, delay: i * 120, ease: 'Back.Out' });
      this.tweens.add({ targets: [capa], scale: 1, duration: 450, delay: i * 120, ease: 'Back.Out' });
      return { i, x, y, ox: 0, fase: Math.random() * 6, hilos, amigo, capa, libre: false };
    });
    this.moverCapullos();
  }

  // los capullos se hamacan: mueve el dibujo y la punta de cada hilo
  moverCapullos() {
    for (const c of this.capullos) {
      if (c.libre) continue;
      c.ox = Math.sin(this.t * 1.7 + c.fase) * this.hamaca;
      const oy = Math.cos(this.t * 1.3 + c.fase) * this.hamaca * 0.3;
      c.capa.x = c.x + c.ox; c.capa.y = c.y + oy;
      c.amigo.x = c.x + c.ox; c.amigo.y = c.y - 2 + oy;
      c.capa.angle = c.ox * 0.15;
      for (const h of c.hilos) { h.x0 = c.x + c.ox + Math.cos(h.a) * 62; h.y0 = c.y + oy + Math.sin(h.a) * 72; }
    }
  }

  // ---------- Cortar ----------
  cortar(a, b) {
    if (this.ganado || this.terminando || this.cambiando) return;
    // ¿tocó a la araña?
    const s = this.squishy.img;
    const ay = s.y + this.squishy.centro.y * s.scaleY;
    if (this.frio <= 0 && Phaser.Math.Distance.Between(b.x, b.y, s.x, ay) < 85) { this.picadura(); return; }
    const linea = new Phaser.Geom.Line(a.x, a.y, b.x, b.y);
    for (const c of this.capullos) {
      if (c.libre) continue;
      for (const h of c.hilos) {
        if (h.cortado) continue;
        if (Phaser.Geom.Intersects.LineToLine(linea, new Phaser.Geom.Line(h.x0, h.y0, h.x1, h.y1))) {
          h.cortado = true;
          Sonido.tono({ tipo: 'triangle', de: 1200, a: 1700, dur: 0.07, vol: 0.14 }); Vibrar.toque();
          brillitos(this, (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 5, [0xffffff, 0xe6e0ff]);
          if (c.hilos.every((x) => x.cortado)) this.liberar(c);
        }
      }
    }
  }

  liberar(c) {
    c.libre = true;
    Sonido.soltar(); Vibrar.soltar();
    // el capullo se cae y el amigo salta contento
    this.tweens.add({ targets: c.capa, y: c.capa.y + 900, angle: 120, alpha: 0, duration: 700, ease: 'Quad.In' });
    this.tweens.add({ targets: c.amigo, y: c.amigo.y - 60, scale: 0.3, duration: 300, ease: 'Back.Out', yoyo: true, hold: 200 });
    brillitos(this, c.capa.x, c.y, 18);
    const completo = this.llenarCorazon();
    if (completo) { this.terminando = true; this.time.delayedCall(500, () => this.transformar()); return; }
    if (this.capullos.every((x) => x.libre)) { this.siguienteTanda(); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Libre!', '¡Gracias, Roma!', '¡Uno menos!']), 1200);
  }

  // terminaste los 4: la Arañita se enoja y cuelga 4 capullos más
  siguienteTanda() {
    this.cambiando = true;
    this.previo = null;
    const viejos = this.capullos;
    this.time.delayedCall(900, () => {
      viejos.forEach((c) => { this.tweens.add({ targets: c.amigo, alpha: 0, y: c.amigo.y + 80, duration: 400, onComplete: () => { c.amigo.destroy(); c.capa.destroy(); } }); });
      Sonido.risaMalvada(); this.squishy.sacudir(1.2);
      this.globo.decir('¡Grrr! ¡Tengo más\ncapullos! Y ahora\nse hamacan más...', 2400);
      this.tweens.add({ targets: this.squishy.img, x: this.W / 2, y: this.H * 0.3, duration: 500, ease: 'Quad.Out' });
      this.time.delayedCall(700, () => { this.tanda++; this.armarTanda(this.tanda); this.destino = null; });
      this.time.delayedCall(1700, () => { this.cambiando = false; });
    });
  }

  picadura() {
    this.frio = 1.4;
    this.previo = null;
    this.fallo('¡Ay! La tocaste.\nTejió un hilo de nuevo');
    Sonido.risaMalvada(); Vibrar.v([90, 50, 90]);
    this.squishy.sacudir(1);
    this.tejerUno(this.capulloMasCerca(true));
    // salta lejos
    const img = this.squishy.img;
    this.tweens.add({ targets: img, x: Phaser.Math.Between(150, this.W - 150), y: this.H * Phaser.Math.FloatBetween(0.32, 0.72), duration: 350, ease: 'Quad.Out' });
  }

  capulloMasCerca(conCortados) {
    const img = this.squishy.img;
    const lista = this.capullos.filter((c) => !c.libre && (!conCortados || c.hilos.some((h) => h.cortado)));
    let mejor = null, d = Infinity;
    for (const c of lista) { const dd = Phaser.Math.Distance.Between(img.x, img.y, c.x, c.y); if (dd < d) { d = dd; mejor = c; } }
    return mejor;
  }

  tejerUno(c) {
    if (!c) return;
    const h = c.hilos.find((x) => x.cortado);
    if (!h) return;
    h.cortado = false;
    Sonido.tono({ tipo: 'sine', de: 500, a: 300, dur: 0.2, vol: 0.12 });
    this.tweens.add({ targets: c.capa, scale: 1.1, duration: 100, yoyo: true });
  }

  // ---------- Araña que camina y teje ----------
  actualizar(dt) {
    this.t += dt;
    if (!this.ganado) this.moverCapullos();
    this.dibujarHilos();
    if (this.ganado || this.cambiando) return;
    this.frio = Math.max(0, this.frio - dt);
    const img = this.squishy.img;
    const libres = this.aciertos;   // amigos liberados en total (0 a 7)
    const vel = (180 + libres * 30) * dif().vel;
    if (!this.destino || Phaser.Math.Distance.Between(img.x, img.y, this.destino.x, this.destino.y) < 20) {
      if (this.destino && this.destino.capullo) {
        // llegó a un capullo: se queda tejiendo un ratito
        this.tejiendo += dt;
        if (this.tejiendo < (0.85 - libres * 0.05) * dif().tiempo) return;
        if (!this.destino.capullo.libre) this.tejerUno(this.destino.capullo);
      }
      this.tejiendo = 0;
      const c = this.capulloMasCerca(true);
      this.destino = c && Math.random() < 0.75 ? { x: c.x, y: c.y + 120, capullo: c }
        : { x: Phaser.Math.Between(150, this.W - 150), y: this.H * Phaser.Math.FloatBetween(0.32, 0.74) };
    }
    const dx = this.destino.x - img.x, dy = this.destino.y - img.y, d = Math.hypot(dx, dy) || 1;
    img.x += (dx / d) * vel * dt; img.y += (dy / d) * vel * dt;
  }

  dibujarHilos() {
    const g = this.gHilos;
    g.clear();
    for (const c of this.capullos) {
      if (c.libre || !c.capa.active) continue;
      for (const h of c.hilos) {
        if (h.cortado) {
          g.lineStyle(4, 0xffffff, 0.3);   // puntitas colgando
          g.lineBetween(h.x1, h.y1, h.x1 + (h.x0 - h.x1) * 0.2, h.y1 + (h.y0 - h.y1) * 0.2 + 20);
          continue;
        }
        g.lineStyle(14, 0xffffff, 0.2); g.lineBetween(h.x0, h.y0, h.x1, h.y1);
        g.lineStyle(6, 0xffffff, 0.95); g.lineBetween(h.x0, h.y0, h.x1, h.y1);
        g.fillStyle(0xffffff, 1); g.fillCircle(h.x1, h.y1, 7);
      }
    }
  }

  transformar() {
    this.capullos.forEach((c) => { if (!c.libre) c.capa.setVisible(false); });
    this.gHilos.clear();
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.62, escala: 0.85 });
  }
}
