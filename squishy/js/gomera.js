// =====================================================================
// GOMERA DE GOLOSINAS: se usa en el Nivel 8 y en la pelea final.
// Tirar el caramelo hacia atrás con el dedo y soltar: sale volando en
// curva (con gravedad). Mientras se apunta se ven puntitos de guía.
// =====================================================================
const GRAVEDAD_GOMERA = 1500;   // qué tanto caen los caramelos
const FUERZA_GOMERA = 8.6;      // qué tan fuerte salen según cuánto se estira
const ESTIRON_MAX = 240;        // cuánto se puede estirar como máximo (px)

class Gomera {
  // opciones: guia (cantidad de puntitos de guía), alImpactar(p) → true si pegó, alPerder()
  constructor(escena, x, y, { guia = 8, alImpactar = () => false, alPerder = () => {} } = {}) {
    this.escena = escena;
    this.x = x; this.y = y;
    this.reposo = { x, y: y - 120 };
    this.guia = guia;
    this.alImpactar = alImpactar; this.alPerder = alPerder;
    this.activa = true;
    this.proyectiles = [];
    this.tirando = false;
    this.cargada = true;

    if (!escena.textures.exists('caramelo')) this.crearTexturaCaramelo();
    this.gPalo = escena.add.graphics().setDepth(30);
    this.gBanda = escena.add.graphics().setDepth(32);
    this.gGuia = escena.add.graphics().setDepth(31);
    this.dibujarPalo();
    this.caramelo = escena.add.image(this.reposo.x, this.reposo.y, 'caramelo').setDepth(33);
    this.dibujarBanda();

    escena.input.on('pointerdown', (p) => this.agarrar(p));
    escena.input.on('pointermove', (p) => { if (p.isDown) this.estirar(p); });
    escena.input.on('pointerup', () => this.soltar());
    this._update = (_t, dt) => this.paso(Math.min(dt, 40) / 1000);
    escena.events.on('update', this._update);
    escena.events.once('shutdown', () => escena.events.off('update', this._update));
  }

  crearTexturaCaramelo() {
    const g = this.escena.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x7fd3ee, 1); g.fillTriangle(0, 10, 0, 62, 34, 36); g.fillTriangle(140, 10, 140, 62, 106, 36);
    g.fillStyle(0xff7eb6, 1); g.fillCircle(70, 36, 36);
    g.fillStyle(0xffffff, 0.8); g.fillRect(50, 4, 10, 64); g.fillRect(78, 4, 10, 64);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(58, 22, 9);
    g.generateTexture('caramelo', 140, 72);
    g.destroy();
  }

  dibujarPalo() {
    const g = this.gPalo, x = this.x, y = this.y;
    g.clear();
    g.lineStyle(30, 0x6b4226, 1);
    g.lineBetween(x, y + 170, x, y + 10);
    g.lineBetween(x, y + 20, x - 85, y - 120); g.lineBetween(x, y + 20, x + 85, y - 120);
    g.fillStyle(0x6b4226, 1); g.fillCircle(x - 85, y - 120, 16); g.fillCircle(x + 85, y - 120, 16);
  }

  dibujarBanda() {
    const g = this.gBanda, c = this.caramelo;
    g.clear();
    g.lineStyle(12, 0xff4f9a, 1);
    g.lineBetween(this.x - 85, this.y - 120, c.x, c.y);
    g.lineBetween(this.x + 85, this.y - 120, c.x, c.y);
  }

  agarrar(p) {
    if (!this.activa || !this.cargada) return;
    if (Phaser.Math.Distance.Between(p.x, p.y, this.caramelo.x, this.caramelo.y) < 160) {
      this.tirando = true;
      Sonido.despertar(); Vibrar.toque();
    }
  }

  estirar(p) {
    if (!this.tirando) return;
    let dx = p.x - this.reposo.x, dy = p.y - this.reposo.y;
    const d = Math.hypot(dx, dy);
    if (d > ESTIRON_MAX) { dx *= ESTIRON_MAX / d; dy *= ESTIRON_MAX / d; }
    if (Math.floor(d / 60) !== Math.floor((this._d || 0) / 60)) Vibrar.v(6);
    this._d = d;
    this.caramelo.setPosition(this.reposo.x + dx, this.reposo.y + dy);
    this.dibujarBanda();
    this.dibujarGuia(-dx * FUERZA_GOMERA, -dy * FUERZA_GOMERA);
  }

  dibujarGuia(vx, vy) {
    const g = this.gGuia;
    g.clear();
    let x = this.caramelo.x, y = this.caramelo.y;
    for (let k = 0; k < this.guia; k++) {
      for (let s = 0; s < 3; s++) { x += vx * 0.02; y += (vy + GRAVEDAD_GOMERA * 0.01) * 0.02; vy += GRAVEDAD_GOMERA * 0.02; }
      g.fillStyle(0xffffff, 0.85 - (k / this.guia) * 0.6); g.fillCircle(x, y, 9);
    }
  }

  soltar() {
    if (!this.tirando) return;
    this.tirando = false;
    this.gGuia.clear();
    const dx = this.caramelo.x - this.reposo.x, dy = this.caramelo.y - this.reposo.y;
    if (Math.hypot(dx, dy) < 45) { this.volverACargar(true); return; }
    // ¡sale volando!
    const p = { img: this.escena.add.image(this.caramelo.x, this.caramelo.y, 'caramelo').setDepth(34), vx: -dx * FUERZA_GOMERA, vy: -dy * FUERZA_GOMERA };
    this.proyectiles.push(p);
    Sonido.tono({ tipo: 'triangle', de: 300, a: 900, dur: 0.18, vol: 0.18 }); Vibrar.v(30);
    this.caramelo.setVisible(false);
    this.cargada = false;
    this.caramelo.setPosition(this.reposo.x, this.reposo.y);
    this.dibujarBanda();
    this.escena.time.delayedCall(450, () => this.volverACargar());
  }

  volverACargar(enSeguida = false) {
    this.caramelo.setPosition(this.reposo.x, this.reposo.y).setVisible(true);
    if (!enSeguida) this.caramelo.setScale(0.3);
    this.escena.tweens.add({ targets: this.caramelo, scale: 1, duration: 200, ease: 'Back.Out' });
    this.cargada = true;
    this.dibujarBanda();
  }

  paso(dt) {
    const W = this.escena.scale.width, H = this.escena.scale.height;
    for (const p of [...this.proyectiles]) {
      // en pasitos chicos, así la curva es igual en cualquier celular (rápido o lento)
      const pasos = Math.max(1, Math.ceil(dt / 0.008)), h = dt / pasos;
      for (let k = 0; k < pasos; k++) { p.img.x += p.vx * h; p.img.y += (p.vy + GRAVEDAD_GOMERA * h / 2) * h; p.vy += GRAVEDAD_GOMERA * h; }
      p.img.angle += 720 * dt;
      if (this.alImpactar(p)) { this.sacar(p); continue; }
      if (p.img.y > H + 100 || p.img.x < -150 || p.img.x > W + 150 || p.img.y < -400) { this.sacar(p); this.alPerder(); }
    }
  }

  sacar(p) {
    p.img.destroy();
    this.proyectiles = this.proyectiles.filter((q) => q !== p);
  }

  ocultar() {
    this.activa = false;
    [this.gPalo, this.gBanda, this.gGuia, this.caramelo].forEach((o) => o.setVisible(false));
    this.proyectiles.forEach((p) => p.img.destroy()); this.proyectiles = [];
  }
}
