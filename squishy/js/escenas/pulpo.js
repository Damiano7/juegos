// =====================================================================
// NIVEL 20 · PULPO · "Cañerías"
// El Pulpo pegajoso necesita agua limpia para sacarse el chicle. Hay una
// grilla de caños desordenados: tocá cada caño para girarlo hasta que el
// agua llegue desde la canilla (izquierda) hasta el Pulpo (derecha).
// Los caños por donde ya pasa el agua se ponen celestes.
// 4 grillas, cada una más grande: 4 corazones.
// =====================================================================
const GRILLAS_PULPO = [[4, 4], [4, 5], [5, 5], [5, 6]];   // columnas, filas
// aberturas de cada caño sin girar (0 arriba, 1 derecha, 2 abajo, 3 izquierda)
const CANOS = { recto: [1, 3], curva: [1, 2], te: [1, 2, 3] };

class EscenaPulpo extends EscenaNivel {
  constructor() { super('pulpo'); }

  create() {
    this.montar({ nivelId: 'pulpo', numero: 20, corazones: GRILLAS_PULPO.length });
    this.ronda = 0;
    this.roma.spr.setVisible(false);
    this.globo.cont.setPosition(this.W * 0.5, this.H * 0.92);
    this.celdas = [];
    this.extra = [];
    this.giros = 0;
    this.input.on('gameobjectdown', (_p, obj) => { Sonido.despertar(); if (obj.celda) this.girar(obj.celda); });
    this.time.delayedCall(400, () => this.globo.decir('Tocá los caños para girarlos\ny que el agua llegue\nhasta el Pulpo', 3000));
    this.time.delayedCall(700, () => this.armar());
  }

  // las vueltas de más cuentan como errores (pocas, para no frustrar)
  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 8 ? 2 : 1; }

  // ---------- Armar una grilla con camino seguro ----------
  armar() {
    const W = this.W, H = this.H;
    const [cols, filas] = GRILLAS_PULPO[this.ronda];
    this.celdas.forEach((c) => c.cont.destroy());
    this.extra.forEach((o) => o.destroy());
    this.extra = [];
    const tam = Math.floor(Math.min((W * 0.76) / cols, (H * 0.56) / filas));
    const x0 = (W - tam * cols) / 2 + tam / 2, y0 = H * 0.28 + ((H * 0.6) - tam * filas) / 2 + tam / 2;
    this.lab = { cols, filas, tam, x0, y0 };
    // un camino que no se cruza, de la izquierda a la derecha
    const entrada = Phaser.Math.Between(0, filas - 1), salida = Phaser.Math.Between(0, filas - 1);
    const camino = this.buscarCamino(cols, filas, entrada, salida);
    const tipo = {};
    camino.forEach(([c, f], i) => {
      const desde = i === 0 ? 3 : this.direccion(camino[i - 1], [c, f], true);
      const hacia = i === camino.length - 1 ? 1 : this.direccion([c, f], camino[i + 1]);
      tipo[c + ',' + f] = this.canoPara(desde, hacia);
    });
    this.solucion = tipo;   // el camino que seguro funciona (para las pruebas)
    this.celdas = [];
    this.minimo = 0;
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      let t = tipo[c + ',' + f];
      if (!t) t = { nombre: Phaser.Utils.Array.GetRandom(['recto', 'curva', 'curva', 'te']), rot: 0 };
      const rot = Phaser.Math.Between(0, 3);
      if (tipo[c + ',' + f]) this.minimo += t.nombre === 'recto' ? (rot - t.rot + 4) % 2 : (t.rot - rot + 4) % 4;
      const cont = this.add.container(x0 + c * tam, y0 + f * tam).setDepth(10).setScale(0);
      const fondo = this.add.rectangle(0, 0, tam - 8, tam - 8, 0x1d3f74, 0.75).setStrokeStyle(4, 0x4f98c0, 0.8);
      const g = this.add.graphics();
      cont.add([fondo, g]);
      fondo.setInteractive({ useHandCursor: true });
      const celda = { c, f, nombre: t.nombre, rot, cont, g, tam, agua: false };
      fondo.celda = celda;
      cont.angle = rot * 90;
      this.dibujarCano(celda);
      this.tweens.add({ targets: cont, scale: 1, duration: 250, delay: (c + f) * 40, ease: 'Back.Out' });
      this.celdas.push(celda);
    }
    // la canilla (entrada) y el Pulpo (salida)
    const yE = y0 + entrada * tam, yS = y0 + salida * tam;
    const canilla = this.add.graphics().setDepth(9);
    canilla.fillStyle(0x9aa7c2, 1); canilla.fillRect(0, yE - tam * 0.14, x0 - tam / 2 + 4, tam * 0.28);
    canilla.fillStyle(0x7d8aa6, 1); canilla.fillCircle(x0 - tam / 2 - 30, yE, 34);
    canilla.fillStyle(0x4fd0ff, 1); canilla.fillRect(0, yE - tam * 0.07, x0 - tam / 2 + 4, tam * 0.14);
    const caño = this.add.graphics().setDepth(9);
    caño.fillStyle(0x9aa7c2, 1); caño.fillRect(x0 + (cols - 0.5) * tam - 4, yS - tam * 0.14, W, tam * 0.28);
    const pulpo = this.add.image(W - 70, yS + 60, fotoSquishy(this, 'pulpo_chicle')).setOrigin(...ORIGEN_SQUISHY).setScale(0.24).setDepth(12);
    this.tweens.add({ targets: pulpo, angle: { from: -5, to: 5 }, duration: 600, yoyo: true, repeat: -1 });
    this.extra.push(canilla, caño, pulpo);
    this.pulpoChico = pulpo;
    this.entrada = entrada; this.salida = salida;
    this.giros = 0;
    this.listo = false;
    this.correrAgua();
  }

  buscarCamino(cols, filas, entrada, salida) {
    // búsqueda al azar (con vuelta atrás) de un camino simple
    const visto = new Set();
    const pasos = [[0, entrada]];
    visto.add('0,' + entrada);
    let intentos = 0;
    const probar = () => {
      if (++intentos > 3000) return false;   // por las dudas: si tarda mucho, se usa el camino simple
      const [c, f] = pasos[pasos.length - 1];
      if (c === cols - 1 && f === salida) return true;
      const vecinos = Phaser.Utils.Array.Shuffle([[c + 1, f], [c, f - 1], [c, f + 1], [c - 1, f]])
        .filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < filas && !visto.has(a + ',' + b));
      // un poquito de preferencia por avanzar a la derecha
      if (Math.random() < 0.5) vecinos.sort((p, q) => q[0] - p[0]);
      for (const v of vecinos) {
        visto.add(v[0] + ',' + v[1]); pasos.push(v);
        if (pasos.length < cols * filas * 0.75 && probar()) return true;
        pasos.pop(); visto.delete(v[0] + ',' + v[1]);
      }
      return false;
    };
    if (!probar()) {
      pasos.length = 0;
      for (let c = 0; c < cols; c++) pasos.push([c, entrada]);
      for (let f = entrada; f !== salida; f += Math.sign(salida - entrada)) pasos.push([cols - 1, f + Math.sign(salida - entrada)]);
    }
    return pasos;
  }

  // dirección de a hacia b (si "entra", la dirección por la que entra el agua a b)
  direccion(a, b, entra = false) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const d = dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0;
    return entra ? (d + 2) % 4 : d;
  }

  // qué caño (y girado cómo) conecta estas dos aberturas
  canoPara(a, b) {
    if ((a + 2) % 4 === b) return { nombre: 'recto', rot: (a % 2 === 1) ? 0 : 1 };
    for (let r = 0; r < 4; r++) {
      const ab = CANOS.curva.map((d) => (d + r) % 4);
      if (ab.includes(a) && ab.includes(b)) return { nombre: 'curva', rot: r };
    }
    return { nombre: 'te', rot: 0 };
  }

  aberturas(celda) { return CANOS[celda.nombre].map((d) => (d + celda.rot) % 4); }

  dibujarCano(celda) {
    const g = celda.g, t = celda.tam, color = celda.agua ? 0x4fd0ff : 0xb9c4da, borde = celda.agua ? 0x1d7fbf : 0x6a7590;
    g.clear();
    const ancho = t * 0.3;
    for (const [w, c] of [[ancho + 10, borde], [ancho, color]]) {
      g.lineStyle(w, c, 1);
      for (const d of CANOS[celda.nombre]) {   // sin girar: el contenedor ya está girado
        const dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d];
        g.lineBetween(0, 0, dx * t * 0.5, dy * t * 0.5);
      }
      g.fillStyle(c, 1); g.fillCircle(0, 0, w / 2);
    }
    if (celda.agua) { g.fillStyle(0xffffff, 0.6); g.fillCircle(-ancho * 0.15, -ancho * 0.15, ancho * 0.15); }
  }

  girar(celda) {
    if (this.ganado || this.listo) return;
    celda.rot = (celda.rot + 1) % 4;
    this.giros++;
    if (this.giros > this.minimo * 2 + 8 && this.giros % 6 === 0) this.fallos++;   // muchas vueltas de más
    Sonido.tono({ tipo: 'triangle', de: 500, a: 650, dur: 0.06, vol: 0.12 }); Vibrar.toque();
    this.tweens.killTweensOf(celda.cont);
    this.tweens.add({ targets: celda.cont, angle: celda.rot * 90 + (celda.rot === 0 ? 360 : 0), duration: 140, ease: 'Back.Out', onComplete: () => celda.cont.setAngle(celda.rot * 90) });
    this.correrAgua();
  }

  // el agua avanza desde la canilla por todos los caños conectados
  correrAgua() {
    const L = this.lab;
    const en = (c, f) => this.celdas.find((x) => x.c === c && x.f === f);
    this.celdas.forEach((x) => { x.antes = x.agua; x.agua = false; });
    const inicio = en(0, this.entrada);
    const cola = [];
    if (this.aberturas(inicio).includes(3)) { inicio.agua = true; cola.push(inicio); }
    let llego = false;
    while (cola.length) {
      const x = cola.shift();
      for (const d of this.aberturas(x)) {
        if (x.c === L.cols - 1 && x.f === this.salida && d === 1) llego = true;
        const n = en(x.c + [0, 1, 0, -1][d], x.f + [-1, 0, 1, 0][d]);
        if (n && !n.agua && this.aberturas(n).includes((d + 2) % 4)) { n.agua = true; cola.push(n); }
      }
    }
    this.celdas.forEach((x) => { if (x.agua !== x.antes) this.dibujarCano(x); });
    if (llego) this.llegoAgua();
  }

  llegoAgua() {
    this.listo = true;
    const p = this.pulpoChico;
    Sonido.soltar(); Vibrar.soltar();
    // chorro de agua sobre el Pulpo
    for (let k = 0; k < 6; k++) this.time.delayedCall(k * 70, () => brillitos(this, p.x - 20, p.y - 80, 6, [0x4fd0ff, 0xffffff, 0x9fd8f5]));
    this.tweens.add({ targets: p, scale: 0.3, duration: 150, yoyo: true, repeat: 1 });
    this.celdas.forEach((x) => { if (x.agua) this.tweens.add({ targets: x.cont, scale: 1.08, duration: 120, yoyo: true, delay: (x.c + x.f) * 30 }); });
    this.ronda++;
    const completo = this.llenarCorazon();
    if (completo) { this.time.delayedCall(800, () => this.transformar()); return; }
    this.globo.decir(['¡Glu glu! ¡Llegó el agua!', '¡Bien! Una más grande', '¡Sos una plomera genial!'][Math.min(this.ronda - 1, 2)], 1600);
    this.time.delayedCall(1700, () => {
      this.celdas.forEach((x, i) => this.tweens.add({ targets: x.cont, scale: 0, duration: 180, delay: i * 15 }));
      this.time.delayedCall(600, () => this.armar());
    });
  }

  transformar() {
    const W = this.W, H = this.H;
    this.celdas.forEach((x) => this.tweens.add({ targets: x.cont, alpha: 0, duration: 300 }));
    this.extra.forEach((o) => this.tweens.add({ targets: o, alpha: 0, duration: 300 }));
    this.roma.spr.setVisible(true);
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W / 2, H * 0.66, 'pulpo_chicle', 0.2);
    this.squishy.habilitado = false;
    this.ganar(this.squishy, { x: W / 2, y: H * 0.66, escala: 1 });
  }
}
