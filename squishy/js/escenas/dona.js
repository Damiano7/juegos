// =====================================================================
// NIVEL 10 · DONA PEGAJOSA · "Ritmo"
// La Dona baila pegada de chicle. Aparecen círculos de colores con un aro
// que se va achicando: hay que tocar el círculo justo cuando el aro llega
// al borde. Cada toque a tiempo toca una nota de la canción.
// Cada 8 notas bien tocadas se llena un corazón. Se va acelerando y al
// final salen de a dos.
// =====================================================================
// separacion: segundos entre notas · aro: segundos que tarda el aro en cerrarse · dobles: chance de nota doble
const RONDAS_DONA = [
  { separacion: 0.85, aro: 1.35, dobles: 0 },
  { separacion: 0.75, aro: 1.25, dobles: 0 },
  { separacion: 0.68, aro: 1.15, dobles: 0.15 },
  { separacion: 0.62, aro: 1.05, dobles: 0.22 },
  { separacion: 0.58, aro: 1.0, dobles: 0.3 },
];
const NOTAS_POR_CORAZON_DONA = 8;
const COLORES_DONA = [0xff7eb6, 0x7fd3ee, 0xffe14d, 0x9be58a, 0xc9a7ff];
const MELODIA_DONA = [0, 4, 7, 12, 9, 7, 4, 7, 5, 9, 12, 9, 7, 4, 2, 0];   // semitonos (desde Do)

class EscenaDona extends EscenaNivel {
  constructor() { super('dona'); }

  create() {
    this.montar({ nivelId: 'dona', numero: 10 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.buenas = 0; this.nota = 0;
    this.globo.cont.setPosition(W * 0.55, H * 0.31);
    this.squishy = new Squishy(this, W / 2, H * 0.52, 'dona_chicle', 0.7);
    this.squishy.habilitado = false;
    this.circulos = [];
    this.reloj = 0;           // tiempo de la canción (s)
    this.proxima = 2.6;       // cuándo aparece la próxima nota
    this.ultimo = { x: W / 2, y: H * 0.72 };
    this.tocando = false;

    this.input.on('pointerdown', (p) => this.tocar(p));
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => { this.events.off('update', alActualizar); Musica.tocar('dulce'); });
    Musica.parar();   // en este nivel la música la tocás vos

    this.time.delayedCall(400, () => this.globo.decir('¡Tocá cada círculo\njusto cuando el aro\nllega al borde!', 3000));
    this.time.delayedCall(1200, () => { this.tocando = true; });
  }

  estrellas() { return this.fallos <= 4 ? 3 : this.fallos <= 10 ? 2 : 1; }

  // ---------- Notas ----------
  lugarNuevo() {
    // cerca de la anterior (para que fluya), dentro de la zona de abajo y lejos de Roma
    const W = this.W, H = this.H;
    for (let k = 0; k < 30; k++) {
      const ang = Math.random() * Math.PI * 2, d = Phaser.Math.Between(220, 380);
      const x = this.ultimo.x + Math.cos(ang) * d, y = this.ultimo.y + Math.sin(ang) * d;
      if (x < 140 || x > W - 140 || y < H * 0.6 || y > H * 0.9) continue;
      if (x < W * 0.34 && y > H * 0.76) continue;   // ahí está Roma
      if (this.circulos.some((c) => Phaser.Math.Distance.Between(x, y, c.x, c.y) < 210)) continue;
      return { x, y };
    }
    return { x: Phaser.Math.Between(W * 0.4, W - 160), y: Phaser.Math.Between(H * 0.62, H * 0.86) };
  }

  crearCirculo(cuando) {
    const r = RONDAS_DONA[this.ronda];
    const { x, y } = this.lugarNuevo();
    this.ultimo = { x, y };
    const color = COLORES_DONA[this.nota % COLORES_DONA.length];
    const cont = this.add.container(x, y).setDepth(20);
    const g = this.add.graphics();
    g.fillStyle(0x2a0f4f, 0.5); g.fillCircle(6, 10, 90);
    g.fillStyle(color, 1); g.fillCircle(0, 0, 88);
    g.lineStyle(10, 0xffffff, 1); g.strokeCircle(0, 0, 88);
    g.fillStyle(0xffffff, 0.45); g.fillEllipse(-28, -32, 60, 30);
    const aro = this.add.graphics();
    cont.add([g, aro]).setScale(0);
    this.tweens.add({ targets: cont, scale: 1, duration: 180, ease: 'Back.Out' });
    const c = { x, y, cont, aro, color, golpe: cuando, aparece: cuando - r.aro * dif().tiempo, nota: this.nota++ };
    this.circulos.push(c);
  }

  dibujarAro(c) {
    const falta = (c.golpe - this.reloj) / (c.golpe - c.aparece);   // 1 → recién aparece, 0 → ¡ahora!
    const radio = 88 + Math.max(0, falta) * 150;
    c.aro.clear();
    c.aro.lineStyle(12, c.color, 0.9); c.aro.strokeCircle(0, 0, radio);
    c.aro.lineStyle(4, 0xffffff, 0.9); c.aro.strokeCircle(0, 0, radio);
  }

  actualizar(dt) {
    if (this.ganado || !this.tocando) return;
    this.reloj += dt;
    const r = RONDAS_DONA[this.ronda];
    const aro = r.aro * dif().tiempo;
    // ¿toca crear la próxima nota? (aparece con anticipación: el aro tarda en cerrarse)
    if (this.reloj >= this.proxima - aro) {
      this.crearCirculo(this.proxima);
      if (Math.random() < r.dobles) this.crearCirculo(this.proxima);   // ¡nota doble! (tocar las dos)
      this.proxima += r.separacion * dif().tiempo * (Math.random() < 0.25 ? 2 : 1);   // a veces un silencio
      // la dona baila al compás
      this.time.delayedCall(aro * 1000, () => { if (!this.ganado) { this.squishy.sacudir(0.35); } });
    }
    for (const c of [...this.circulos]) {
      this.dibujarAro(c);
      if (this.reloj - c.golpe > 0.26 * dif().tiempo) this.perdida(c);
    }
  }

  tocar(p) {
    Sonido.despertar();
    if (this.ganado || !this.tocando) return;
    // el círculo más cercano al dedo
    let mejor = null, d = 125;
    for (const c of this.circulos) { const dd = Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y); if (dd < d) { d = dd; mejor = c; } }
    if (!mejor) return;
    const error = Math.abs(this.reloj - mejor.golpe);
    if (error > 0.38 * dif().tiempo) {   // demasiado pronto
      this.cartelito(mejor.x, mejor.y - 120, '¡Pronto!', '#ffd3ea');
      this.tweens.add({ targets: mejor.cont, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 1, onComplete: () => mejor.cont.setAngle(0) });
      return;
    }
    this.acierto(mejor, error < 0.12 ? '¡Perfecto!' : '¡Bien!');
  }

  acierto(c, texto) {
    this.sacar(c);
    const n = MELODIA_DONA[c.nota % MELODIA_DONA.length];
    Sonido.tono({ tipo: 'triangle', de: 523 * Math.pow(2, n / 12), dur: 0.25, vol: 0.22 });
    Vibrar.toque();
    brillitos(this, c.x, c.y, 10, [c.color, 0xffffff]);
    this.cartelito(c.x, c.y - 110, texto, texto === '¡Perfecto!' ? COLORES.amarillo : '#ffffff');
    this.tweens.add({ targets: c.cont, scale: 1.5, alpha: 0, duration: 220, onComplete: () => c.cont.destroy() });
    this.buenas++;
    if (this.buenas >= NOTAS_POR_CORAZON_DONA) this.corazonLleno();
  }

  perdida(c) {
    this.sacar(c);
    this.fallos++;
    Sonido.buu();
    this.cartelito(c.x, c.y - 110, '¡Uy!', '#c9a7ff');
    this.buenas = Math.max(0, this.buenas - 1);
    this.tweens.add({ targets: c.cont, scale: 0, alpha: 0, duration: 250, onComplete: () => c.cont.destroy() });
    if (this.fallos % 4 === 0) { this.squishy.sacudir(0.8); Sonido.risaMalvada(); this.globo.decir('¡Jiji! Tocá cuando\nel aro llega al borde', 1800); }
  }

  sacar(c) { Phaser.Utils.Array.Remove(this.circulos, c); }

  corazonLleno() {
    this.buenas = 0;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.transformar(); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_DONA.length - 1);
    // un respirito entre corazones
    this.tocando = false;
    this.circulos.forEach((c) => this.tweens.add({ targets: c.cont, alpha: 0, duration: 200, onComplete: () => c.cont.destroy() }));
    this.circulos = [];
    const frases = ['¡Qué ritmo!', '¡Más rápido!', '¡Ojo! Ahora salen\nde a dos', '¡Ya casi!'];
    this.globo.decir(frases[Math.min(this.aciertos - 1, frases.length - 1)], 1600);
    this.time.delayedCall(1500, () => { this.proxima = this.reloj + 1.3; this.tocando = true; });
  }

  cartelito(x, y, texto, color) {
    const t = this.add.text(x, y, texto, estiloTexto(46, color)).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: t, y: y - 70, alpha: 0, duration: 650, ease: 'Quad.Out', onComplete: () => t.destroy() });
  }

  transformar() {
    this.tocando = false;
    this.circulos.forEach((c) => c.cont.destroy());
    this.circulos = [];
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    Musica.tocar('dulce');
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1.05 });
  }
}
