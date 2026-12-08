// =====================================================================
// NIVEL 2 · DUMPLING MOMIA · "Desvendar"
// Está envuelto en vendas. Hay que agarrar la puntita de cada venda y
// arrastrarla a lo largo para desenrollarla. Después aparecen arañitas:
// si el dedo toca una mientras desenrolla, la venda se vuelve a enrollar
// un poco. Desde la mitad, la momia se mueve de lado a lado. Cuando le
// sacás las 6 primeras, ¡se vuelve a envolver con 4 vendas más!
// =====================================================================
const VENDAS_DUMPLING = 10;
const TANDAS_DUMPLING = [[-45, -95, -145, -190, -235, -275], [-60, -130, -200, -262]];
const ESCALA_DUMPLING = 1.15;

class EscenaDumpling extends EscenaNivel {
  constructor() { super('dumpling'); }

  create() {
    this.montar({ nivelId: 'dumpling', numero: 2, corazones: VENDAS_DUMPLING });
    const W = this.W, H = this.H;
    this.baseY = H * 0.68;
    this.squishy = new Squishy(this, W / 2, this.baseY, 'dumpling_halloween', ESCALA_DUMPLING);
    this.squishy.habilitado = false; // en este nivel se tocan las vendas, no el squishy

    this.tanda = 0; this.hechas = 0;
    this.crearVendas(TANDAS_DUMPLING[0]);
    this.gVendas = this.add.graphics().setDepth(8);
    this.gArrastre = this.add.graphics().setDepth(9);
    this.aranas = [];
    this.activa = null;

    this.time.delayedCall(400, () => this.globo.decir('Agarrá la puntita de\nuna venda y arrastrala\npara desenrollarla'));

    this.input.on('pointerdown', (p) => this.agarrar(p));
    this.input.on('pointermove', (p) => { if (p.isDown) this.tirar(p); });
    this.input.on('pointerup', () => { this.activa = null; });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
  }

  // ---------- Vendas ----------
  crearVendas(alturas) {
    // Medio ancho del dumpling a una altura y (relativa a la base, sin escala)
    const medioAncho = (y) => {
      const c = -85;
      if (y < c) return 200 * Math.sqrt(Math.max(0, 1 - ((y - c) / 190) ** 2));
      return 200 * Math.pow(Math.max(0, 1 - Math.abs((y - c) / 85) ** 3.5), 1 / 3.5);
    };
    this.vendas = alturas.map((y, i) => {
      const ang = (i % 2 ? 1 : -1) * 0.2;
      const hw = Math.max(80, medioAncho(y)) * ESCALA_DUMPLING * 1.02;
      return { yc: y * ESCALA_DUMPLING, ang, L: hw / Math.cos(ang), lado: i % 2 ? -1 : 1, r: 1, hecha: false, i };
    });
  }

  // Puntos de una venda según dónde está el squishy ahora
  geometria(v) {
    const img = this.squishy.img;
    const cx = img.x, cy = img.y + v.yc * (img.scaleY / ESCALA_DUMPLING);
    const dx = Math.cos(v.ang), dy = Math.sin(v.ang);
    const S = { x: cx - v.lado * dx * v.L, y: cy - v.lado * dy * v.L };   // punta fija
    const E = { x: cx + v.lado * dx * v.L, y: cy + v.lado * dy * v.L };   // punta suelta (al empezar)
    const Q = { x: S.x + (E.x - S.x) * v.r, y: S.y + (E.y - S.y) * v.r }; // hasta dónde sigue enrollada
    return { S, E, Q, n: { x: -dy, y: dx } };
  }

  agarrar(p) {
    Sonido.despertar();
    if (this.ganado || this.ocupado) return;
    let mejor = null, dist = 95;
    for (const v of this.vendas) {
      if (v.hecha) continue;
      const { Q } = this.geometria(v);
      const d = Phaser.Math.Distance.Between(p.x, p.y, Q.x, Q.y);
      if (d < dist) { mejor = v; dist = d; }
    }
    if (mejor) { this.activa = mejor; this.globo.ocultar(); Sonido.plop(); Vibrar.toque(); }
  }

  tirar(p) {
    const v = this.activa;
    if (!v || this.ganado) return;
    const { S, E, n } = this.geometria(v);
    const ex = E.x - S.x, ey = E.y - S.y, len2 = ex * ex + ey * ey;
    const t = ((p.x - S.x) * ex + (p.y - S.y) * ey) / len2;
    const lejos = Math.abs((p.x - S.x) * n.x + (p.y - S.y) * n.y);
    if (lejos > 230) { this.activa = null; return; }          // se soltó (sin castigo)
    const nuevo = Phaser.Math.Clamp(t, 0, 1);
    if (nuevo < v.r) {
      if (Math.floor(v.r * 8) !== Math.floor(nuevo * 8)) Vibrar.toque();
      v.r = nuevo;
    }
    this.dedo = { x: p.x, y: p.y };
    if (v.r <= 0.05) this.vendaLista(v, p);
  }

  vendaLista(v, p) {
    v.hecha = true; v.r = 0;
    this.activa = null;
    // la venda sale volando
    const tira = this.add.graphics({ x: p.x, y: p.y }).setDepth(12);
    tira.fillStyle(0xefe6d2, 1); tira.fillRoundedRect(-120, -22, 240, 44, 16);
    tira.lineStyle(4, 0xb9a989, 1); tira.strokeRoundedRect(-120, -22, 240, 44, 16);
    this.tweens.add({ targets: tira, y: p.y - 500, x: p.x + Phaser.Math.Between(-200, 200), angle: Phaser.Math.Between(-200, 200), alpha: 0, duration: 800, onComplete: () => tira.destroy() });
    Sonido.soltar(); Vibrar.soltar();
    this.squishy.sacudir(0.6);
    const completo = this.llenarCorazon();
    if (completo) { this.transformar(); return; }
    const hechas = ++this.hechas;
    if (this.vendas.every((x) => x.hecha)) { this.reenvolver(); return; }
    if (hechas === 2) this.globo.decir('¡Cuidado con las arañitas!\nNo las toques', 2400);
    else if (hechas === 3) { this.globo.decir('¡Ahora se mueve!', 1800); this.empezarAMoverse(); }
    else this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Bien!', '¡Una menos!', '¡Eso!']), 1200);
  }

  // ¡La momia se vuelve a envolver! Las vendas nuevas se enrollan solas
  reenvolver() {
    this.ocupado = true;
    this.globo.decir('¡Uy! ¡Se está\nvolviendo a envolver!', 2200);
    this.roma.sorprenderse();
    Sonido.risaMalvada();
    this.time.delayedCall(700, () => {
      this.tanda++;
      this.crearVendas(TANDAS_DUMPLING[1]);
      this.vendas.forEach((v, i) => {
        v.r = 0;
        this.tweens.add({ targets: v, r: 1, duration: 500, delay: i * 220, ease: 'Quad.Out', onStart: () => { Sonido.tono({ tipo: 'sine', de: 300, a: 600, dur: 0.15, vol: 0.12 }); this.squishy.sacudir(0.4); } });
      });
      this.time.delayedCall(4 * 220 + 600, () => { this.ocupado = false; this.globo.decir('¡4 más! Y las arañas\nandan más rápido', 2000); });
    });
  }

  empezarAMoverse() {
    const img = this.squishy.img;
    this.mueve = this.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 3200, repeat: -1, onUpdate: (tw) => { img.x = this.W / 2 + Math.sin(tw.getValue()) * this.W * 0.12; } });
  }

  // ---------- Arañitas ----------
  cuantasAranas() {
    const hechas = this.hechas;
    return hechas >= 7 ? 3 : hechas >= 4 ? 2 : hechas >= 2 ? 1 : 0;
  }

  nuevaArana() {
    const g = this.add.graphics().setDepth(11);
    const a = { g, x: Phaser.Math.Between(0, 1) ? -60 : this.W + 60, y: this.baseY - Phaser.Math.Between(60, 300), fase: Math.random() * 6, frio: 0 };
    this.elegirDestino(a);
    this.aranas.push(a);
  }

  elegirDestino(a) {
    const img = this.squishy.img;
    a.tx = img.x + Phaser.Math.Between(-280, 280);
    a.ty = img.y - Phaser.Math.Between(20, 330);
  }

  dibujarArana(a) {
    const g = a.g;
    g.clear(); g.setPosition(a.x, a.y);
    g.lineStyle(6, 0x1a1026, 1);
    for (let k = 0; k < 4; k++) {
      const m = Math.sin(a.fase * 2 + k) * 8;
      for (const lado of [-1, 1]) {
        const y0 = -12 + k * 9;
        g.beginPath(); g.moveTo(0, y0);
        g.lineTo(lado * 30, y0 - 16 + m); g.lineTo(lado * 46, y0 + 10 + m);
        g.strokePath();
      }
    }
    g.fillStyle(0x1a1026, 1); g.fillCircle(0, 8, 24); g.fillCircle(0, -20, 15);
    g.fillStyle(0xffffff, 1); g.fillCircle(-6, -22, 5); g.fillCircle(6, -22, 5);
    g.fillStyle(0xff2d3d, 1); g.fillCircle(-6, -22, 2.5); g.fillCircle(6, -22, 2.5);
  }

  actualizar(dt) {
    // dibujar vendas
    const g = this.gVendas;
    g.clear();
    const parpadeo = 0.5 + 0.5 * Math.sin(this.time.now / 180);
    for (const v of this.vendas) {
      if (v.hecha) continue;
      const { S, Q, n } = this.geometria(v);
      const w = 28;
      const pts = [
        { x: S.x + n.x * w, y: S.y + n.y * w }, { x: Q.x + n.x * w, y: Q.y + n.y * w },
        { x: Q.x - n.x * w, y: Q.y - n.y * w }, { x: S.x - n.x * w, y: S.y - n.y * w },
      ];
      g.fillStyle(0xefe6d2, 1); g.fillPoints(pts, true);
      g.lineStyle(4, 0xb9a989, 1); g.strokePoints(pts, true);
      // rayitas de tela
      g.lineStyle(3, 0xd6caae, 1);
      const len = Phaser.Math.Distance.Between(S.x, S.y, Q.x, Q.y);
      for (let d = 30; d < len; d += 55) {
        const fx = S.x + (Q.x - S.x) * (d / len), fy = S.y + (Q.y - S.y) * (d / len);
        g.lineBetween(fx + n.x * w * 0.8, fy + n.y * w * 0.8, fx - n.x * w * 0.8 + (Q.x - S.x) / len * 14, fy - n.y * w * 0.8 + (Q.y - S.y) / len * 14);
      }
      // la puntita para agarrar (brilla)
      // la puntita suelta: una solapa que brilla para que se vea dónde agarrar
      const ux = (Q.x - S.x) / (len || 1), uy = (Q.y - S.y) / (len || 1);
      const solapa = [
        { x: Q.x + n.x * w, y: Q.y + n.y * w }, { x: Q.x + ux * 34 + n.x * w * 0.7, y: Q.y + uy * 34 + n.y * w * 0.7 - 10 },
        { x: Q.x + ux * 34 - n.x * w * 0.7, y: Q.y + uy * 34 - n.y * w * 0.7 - 10 }, { x: Q.x - n.x * w, y: Q.y - n.y * w },
      ];
      if (this.activa !== v) { g.fillStyle(0xffe14d, 0.3 + 0.4 * parpadeo); g.fillCircle(Q.x + ux * 16, Q.y + uy * 16, 44); }
      g.fillStyle(0xfaf5e8, 1); g.fillPoints(solapa, true);
      g.lineStyle(4, 0xb9a989, 1); g.strokePoints(solapa, true);
    }
    // la parte que se está desenrollando cuelga hasta el dedo
    const ga = this.gArrastre;
    ga.clear();
    if (this.activa && this.dedo) {
      const { Q } = this.geometria(this.activa);
      ga.lineStyle(36, 0xb9a989, 1); ga.lineBetween(Q.x, Q.y, this.dedo.x, this.dedo.y);
      ga.lineStyle(28, 0xefe6d2, 1); ga.lineBetween(Q.x, Q.y, this.dedo.x, this.dedo.y);
    }

    if (this.ganado) { this.aranas.forEach((a) => a.g.setVisible(false)); return; }

    // arañitas
    while (this.aranas.length < this.cuantasAranas()) this.nuevaArana();
    const rapidez = (this.hechas >= 6 ? 340 : this.hechas >= 4 ? 300 : 210) * dif().vel;
    for (const a of this.aranas) {
      a.fase += dt * 8; a.frio = Math.max(0, a.frio - dt);
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 20) this.elegirDestino(a);
      else { a.x += (dx / d) * rapidez * dt; a.y += (dy / d) * rapidez * dt; }
      this.dibujarArana(a);
      // ¿el dedo tocó una araña mientras desenrollaba?
      if (this.activa && this.dedo && a.frio <= 0 && Phaser.Math.Distance.Between(this.dedo.x, this.dedo.y, a.x, a.y) < 75) this.picadura(a);
    }
  }

  picadura(a) {
    const v = this.activa;
    this.activa = null;
    v.r = Math.min(1, v.r + 0.35);    // la venda se vuelve a enrollar un poco
    a.frio = 1.5;
    a.tx = a.x + (a.x < this.W / 2 ? -300 : 300); a.ty = a.y - 150;
    Sonido.buu(); Vibrar.v([90, 50, 90]);
    this.fallo('¡Ay, una araña!\nEsquivala');
    this.tweens.add({ targets: this.squishy.img, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => this.squishy.img.setAngle(0) });
  }

  transformar() {
    if (this.mueve) { this.mueve.stop(); this.mueve = null; }
    this.gVendas.clear(); this.gArrastre.clear();
    this.aranas.forEach((a) => this.tweens.add({ targets: a.g, alpha: 0, duration: 300 }));
    this.ganar(this.squishy, { x: this.W / 2, y: this.baseY, escala: ESCALA_DUMPLING });
  }
}
