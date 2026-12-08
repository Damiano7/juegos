// =====================================================================
// NIVEL 6 · GELATINA ZOMBI · "Revienta-burbujas"
// La Gelatina Zombi se divide en gelatinitas que salen de las tumbas.
// Hay que tocarlas antes de que se escondan. ¡Pero ojo! Desde la mitad
// también se asoman amigos ya rescatados: a esos NO hay que tocarlos.
// Cada 7 gelatinitas reventadas se llena un corazón.
// =====================================================================
const RONDAS_GELATINA = [
  { visible: 1400, cada: 950, juntas: 1, amigos: 0 },
  { visible: 1200, cada: 820, juntas: 2, amigos: 0 },
  { visible: 1050, cada: 720, juntas: 2, amigos: 0.25 },
  { visible: 920, cada: 640, juntas: 3, amigos: 0.3 },
  { visible: 820, cada: 580, juntas: 3, amigos: 0.36 },
];
const POR_CORAZON_GELATINA = 7;

class EscenaGelatina extends EscenaNivel {
  constructor() { super('gelatina'); }

  create() {
    this.montar({ nivelId: 'gelatina', numero: 6 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.reventadas = 0;
    this.squishy = new Squishy(this, W / 2, H * 0.4, 'gelatina_halloween', 0.55);
    this.squishy.habilitado = false;

    // 9 tumbas con su agujero
    this.tumbas = [];
    for (const fy of [0.52, 0.63, 0.74]) for (const fx of [0.22, 0.5, 0.78]) {
      const x = W * fx, y = H * fy;
      const g = this.add.graphics().setDepth(2);
      g.fillStyle(0x8a84a8, 1); g.fillRoundedRect(x - 55, y - 150, 110, 105, { tl: 55, tr: 55, bl: 4, br: 4 });
      g.fillStyle(0x6b6488, 1); g.fillRect(x - 6, y - 128, 12, 50); g.fillRect(x - 22, y - 112, 44, 12);
      g.fillStyle(0x4a3a2a, 1); g.fillEllipse(x, y, 200, 70);
      g.fillStyle(0x1a0d06, 1); g.fillEllipse(x, y - 4, 160, 48);
      const tapa = this.add.graphics().setDepth(4);      // borde de adelante del agujero (tapa lo que está escondido)
      tapa.fillStyle(0x4a3a2a, 1); tapa.fillEllipse(x, y + 18, 200, 40);
      this.tumbas.push({ x, y, quien: null });
    }

    this.input.on('pointerdown', (p) => this.tocar(p));
    this.time.delayedCall(450, () => this.globo.decir('¡Tocá las gelatinitas\nverdes antes de que\nse escondan!', 2600));
    this.time.delayedCall(2600, () => this.empezarRonda());
  }

  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 8 ? 2 : 1; }

  empezarRonda() {
    if (this.ganado) return;
    const r = RONDAS_GELATINA[this.ronda];
    this.reventadas = 0;
    // la grande se sacude y se divide
    this.squishy.sacudir(1); Sonido.buu();
    if (r.amigos && this.ronda === 2) this.globo.decir('¡Cuidado! Los amigos\nrescatados también salen.\n¡A ellos no!', 2800);
    if (this.salida) this.salida.remove();
    this.salida = this.time.addEvent({ delay: r.cada * dif().tiempo, loop: true, callback: () => this.asomar() });
  }

  asomar() {
    const r = RONDAS_GELATINA[this.ronda];
    const ocupadas = this.tumbas.filter((t) => t.quien).length;
    if (ocupadas >= r.juntas || this.ganado) return;
    const libre = Phaser.Utils.Array.GetRandom(this.tumbas.filter((t) => !t.quien));
    const amigo = Math.random() < r.amigos;
    const apariencia = amigo ? Phaser.Utils.Array.GetRandom(['bao_normal', 'dumpling_normal', 'manteca_normal', 'gatito_normal', 'murcielago_normal']) : 'gelatina_halloween';
    const img = this.add.image(libre.x, libre.y + 8, fotoSquishy(this, apariencia)).setOrigin(...ORIGEN_SQUISHY).setDepth(3).setScale(0.26, 0);
    const q = { img, amigo, tumba: libre, vivo: true };
    libre.quien = q;
    this.tweens.add({ targets: img, scaleY: 0.26, duration: 160, ease: 'Back.Out' });
    q.timer = this.time.delayedCall(r.visible * dif().tiempo, () => this.esconder(q, true));
  }

  esconder(q, escapo) {
    if (!q.vivo) return;
    q.vivo = false;
    q.tumba.quien = null;
    if (q.timer) q.timer.remove();
    this.tweens.add({ targets: q.img, scaleY: 0, duration: 140, onComplete: () => q.img.destroy() });
    if (escapo && !q.amigo) { this.fallos++; Sonido.tono({ tipo: 'triangle', de: 300, a: 200, dur: 0.12, vol: 0.1 }); }
  }

  tocar(p) {
    Sonido.despertar();
    if (this.ganado || this.ocupado) return;
    const q = this.tumbas.map((t) => t.quien).find((x) => x && x.vivo && Math.abs(p.x - x.tumba.x) < 120 && p.y < x.tumba.y + 50 && p.y > x.tumba.y - 200);
    if (!q) return;
    if (q.amigo) {
      // ¡era un amigo!
      this.fallo('¡Ese es un amigo!\nA las verdes nomás');
      Sonido.buu(); Vibrar.v([80, 50, 80]);
      this.tweens.add({ targets: q.img, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 2 });
      this.esconder(q, false);
      return;
    }
    // ¡plop!
    q.vivo = false; q.tumba.quien = null; q.timer.remove();
    Sonido.plop(); Vibrar.toque();
    brillitos(this, q.img.x, q.img.y - 50, 10, [0x7fc97a, 0xd4f5c4, 0xffffff]);
    this.tweens.add({ targets: q.img, scaleX: 0.4, scaleY: 0.05, alpha: 0, duration: 160, onComplete: () => q.img.destroy() });
    this.squishy.sacudir(0.4);
    this.reventadas++;
    if (this.reventadas >= POR_CORAZON_GELATINA) this.rondaLista();
  }

  rondaLista() {
    this.salida.remove();
    this.tumbas.forEach((t) => { if (t.quien) this.esconder(t.quien, false); });
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.transformar(); return; }
    this.globo.decir(Phaser.Utils.Array.GetRandom(['¡Bien!', '¡Plop plop!', '¡Ahora más rápido!']), 1300);
    this.ocupado = true;
    this.time.delayedCall(1200, () => { this.ocupado = false; this.empezarRonda(); });
  }

  transformar() {
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.46, escala: 0.95 });
  }
}
