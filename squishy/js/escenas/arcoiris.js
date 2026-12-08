// =====================================================================
// NIVEL 28 · ARCOÍRIS · "La gran mezcla"
// El Arcoíris pegajoso propone minijuegos rapidísimos, uno atrás del otro
// (5 segundos cada uno): tocar varias veces, tocar un color, deslizar,
// atrapar una estrella, contar, encontrar los iguales... ¡y quedarse quieta!
// Cada 2 minijuegos ganados se llena un corazón (5 corazones). Al final
// hay menos tiempo para cada uno.
// =====================================================================
const MINIJUEGOS_ARCOIRIS = ['apretar', 'color', 'deslizar', 'atrapar', 'contar', 'quieto', 'iguales'];
const GANADOS_POR_CORAZON = 2;
const AMIGOS_ARCOIRIS = ['bao_normal', 'gatito_normal', 'dona_normal', 'pinguino_normal', 'pulpo_normal', 'ajolote_normal', 'nube_normal', 'caramelo_normal', 'foca_normal', 'cupcake_normal'];
const COLORES_MINI = [{ n: 'ROSAS', c: 0xff7eb6 }, { n: 'CELESTES', c: 0x7fd3ee }, { n: 'AMARILLOS', c: 0xffe14d }, { n: 'VERDES', c: 0x7ee08a }];

class EscenaArcoiris extends EscenaNivel {
  constructor() { super('arcoiris'); }

  create() {
    this.montar({ nivelId: 'arcoiris', numero: 28 });
    const W = this.W, H = this.H;
    this.ganadosRonda = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.8);
    this.squishy = new Squishy(this, W * 0.84, H * 0.37, 'arcoiris_chicle', 0.3);
    this.squishy.habilitado = false;
    this.mini = this.add.container(0, 0).setDepth(20);
    this.consigna = this.add.text(W / 2, H * 0.3, '', estiloTexto(66, COLORES.amarillo, '#5a1f00', { align: 'center' })).setOrigin(0.5).setDepth(25);
    this.gReloj = this.add.graphics().setDepth(25);
    this.ultimo = null;
    this.activo = null;

    let inicio = null;
    this.input.on('pointerdown', (p) => {
      Sonido.despertar(); this.globo.ocultar();
      inicio = { x: p.x, y: p.y };
      if (this.activo && this.activo.toque) this.activo.toque(p);
    });
    this.input.on('pointerup', (p) => {
      if (!inicio) return;
      const dx = p.x - inicio.x, dy = p.y - inicio.y;
      inicio = null;
      if (Math.hypot(dx, dy) > 70 && this.activo && this.activo.desliza) this.activo.desliza(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Juegos rapidísimos!\nLeé qué hay que hacer\ny hacelo antes del tiempo', 3000));
    this.time.delayedCall(3300, () => this.siguiente());
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 5 ? 2 : 1; }

  // ---------- Ronda de minijuegos ----------
  siguiente() {
    if (this.ganado) return;
    this.mini.removeAll(true);
    let tipo;
    do { tipo = Phaser.Utils.Array.GetRandom(MINIJUEGOS_ARCOIRIS); } while (tipo === this.ultimo);
    this.ultimo = tipo;
    const segundos = (this.aciertos >= 3 ? 4 : 5) * dif().tiempo * (tipo === 'quieto' ? 0.7 : 1);
    this.tiempo = segundos; this.restante = segundos;
    this.activo = this['mini_' + tipo]();
    this.activo.tipo = tipo;
    this.consigna.setText(this.activo.texto).setScale(0);
    this.tweens.add({ targets: this.consigna, scale: 1, duration: 250, ease: 'Back.Out' });
    Sonido.tono({ tipo: 'triangle', de: 660, a: 990, dur: 0.12, vol: 0.15 });
    this.squishy.sacudir(0.5);
  }

  actualizar(dt) {
    const g = this.gReloj;
    g.clear();
    if (!this.activo || this.ganado) return;
    if (this.activo.paso) this.activo.paso(dt);
    this.restante -= dt;
    // barra de tiempo
    const W = this.W, y = this.H * 0.365, x0 = W * 0.12, w = W * 0.76, f = Math.max(0, this.restante / this.tiempo);
    g.fillStyle(0x2a0f4f, 0.8); g.fillRoundedRect(x0 - 6, y - 6, w + 12, 32, 16);
    g.fillStyle(f > 0.35 ? 0x7ee08a : 0xff7a6a, 1); if (f > 0.02) g.fillRoundedRect(x0, y, w * f, 20, 10);
    if (this.restante <= 0) { if (this.activo.alTerminar) this.activo.alTerminar(); else this.perdio('¡Se acabó el tiempo!'); }
  }

  gano() {
    if (!this.activo) return;
    this.activo = null;
    Sonido.soltar(); Vibrar.soltar();
    brillitos(this, this.W / 2, this.H * 0.55, 16);
    this.consigna.setText('¡Bien!');
    this.ganadosRonda++;
    if (this.ganadosRonda >= GANADOS_POR_CORAZON) {
      this.ganadosRonda = 0;
      const completo = this.llenarCorazon();
      if (completo) { this.time.delayedCall(500, () => this.transformar()); return; }
    }
    this.time.delayedCall(800, () => this.siguiente());
  }

  perdio(frase) {
    if (!this.activo) return;
    this.activo = null;
    this.fallos++;
    Sonido.buu(); Vibrar.v([70, 40, 70]);
    this.consigna.setText(frase || '¡Uy!');
    this.squishy.sacudir(1); Sonido.risaMalvada();
    this.time.delayedCall(1000, () => this.siguiente());
  }

  zona() { return { x0: this.W * 0.14, x1: this.W * 0.86, y0: this.H * 0.43, y1: this.H * 0.74 }; }

  // ---------- Los minijuegos ----------
  mini_apretar() {
    const W = this.W, H = this.H, n = Phaser.Math.Between(5, 7);
    const img = this.add.image(W / 2, H * 0.66, fotoSquishy(this, Phaser.Utils.Array.GetRandom(AMIGOS_ARCOIRIS))).setOrigin(...ORIGEN_SQUISHY).setScale(0.6);
    const cuenta = this.add.text(W / 2, H * 0.45, '0 / ' + n, estiloTexto(60)).setOrigin(0.5);
    this.mini.add([img, cuenta]);
    let k = 0;
    return {
      texto: '¡Tocalo ' + n + ' veces!',
      toque: (p) => {
        if (Phaser.Math.Distance.Between(p.x, p.y, img.x, img.y - 130) > 230) return;
        k++; cuenta.setText(k + ' / ' + n);
        this.tweens.killTweensOf(img); img.setScale(0.6);
        this.tweens.add({ targets: img, scaleY: 0.48, scaleX: 0.7, duration: 70, yoyo: true });
        Sonido.apretar(); Vibrar.toque();
        if (k >= n) this.gano();
      },
    };
  }

  mini_color() {
    const z = this.zona(), col = Phaser.Utils.Array.GetRandom(COLORES_MINI);
    const otros = COLORES_MINI.filter((c) => c !== col);
    const cuantos = Phaser.Math.Between(2, 3);
    const lista = [];
    for (let k = 0; k < 7; k++) lista.push(k < cuantos ? col : Phaser.Utils.Array.GetRandom(otros));
    const lugares = [];
    const bolitas = lista.map((c) => {
      let x, y;
      for (let t = 0; t < 30; t++) { x = Phaser.Math.Between(z.x0, z.x1); y = Phaser.Math.Between(z.y0, z.y1); if (lugares.every((l) => Phaser.Math.Distance.Between(x, y, l.x, l.y) > 170)) break; }
      lugares.push({ x, y });
      const b = this.add.circle(x, y, 68, c.c).setStrokeStyle(8, 0xffffff);
      this.mini.add(b);
      return { b, c, x, y, ok: false };
    });
    return {
      texto: '¡Tocá los ' + col.n + '!',
      toque: (p) => {
        const b = bolitas.find((q) => !q.ok && Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) < 80);
        if (!b) return;
        if (b.c !== col) { this.perdio('¡Ese no era ' + col.n.toLowerCase().slice(0, -1) + '!'); return; }
        b.ok = true; Sonido.plop(); Vibrar.toque();
        this.tweens.add({ targets: b.b, scale: 0, duration: 150 });
        if (bolitas.filter((q) => q.c === col).every((q) => q.ok)) this.gano();
      },
    };
  }

  mini_deslizar() {
    const W = this.W, H = this.H, d = Phaser.Math.Between(0, 3);
    const g = this.add.graphics({ x: W / 2, y: H * 0.58 }).setAngle([-90, 0, 90, 180][d]);
    const forma = [{ x: -130, y: -45 }, { x: 20, y: -45 }, { x: 20, y: -110 }, { x: 140, y: 0 }, { x: 20, y: 110 }, { x: 20, y: 45 }, { x: -130, y: 45 }];
    g.fillStyle(0xffffff, 1); g.fillPoints(forma, true); g.lineStyle(10, 0x2b1838, 1); g.strokePoints(forma, true);
    this.mini.add(g);
    this.tweens.add({ targets: g, scale: 1.12, duration: 300, yoyo: true, repeat: -1 });
    return {
      texto: '¡Deslizá para ' + ['ARRIBA', 'la DERECHA', 'ABAJO', 'la IZQUIERDA'][d] + '!',
      desliza: (dir) => { if (dir === d) this.gano(); else this.perdio('¡Para el otro lado!'); },
    };
  }

  mini_atrapar() {
    const z = this.zona();
    const img = this.add.image(Phaser.Math.Between(z.x0, z.x1), z.y0 - 40, 'chispa').setTint(0xffe14d).setScale(1.6);
    this.mini.add(img);
    const vx = Phaser.Math.Between(-150, 150);
    return {
      texto: '¡Atrapá la estrella!',
      paso: (dt) => {
        img.y += 260 * dif().vel * dt; img.x = Phaser.Math.Clamp(img.x + vx * dt, z.x0, z.x1); img.angle += 200 * dt;
        if (img.y > this.H * 0.8) this.perdio('¡Se cayó!');
      },
      toque: (p) => { if (Phaser.Math.Distance.Between(p.x, p.y, img.x, img.y) < 110) { Sonido.plop(); this.gano(); } },
    };
  }

  mini_contar() {
    const W = this.W, H = this.H, z = this.zona(), n = Phaser.Math.Between(2, 6);
    const lugares = [];
    for (let k = 0; k < n; k++) {
      let x, y;
      for (let t = 0; t < 30; t++) { x = Phaser.Math.Between(z.x0, z.x1); y = Phaser.Math.Between(z.y0, H * 0.6); if (lugares.every((l) => Phaser.Math.Distance.Between(x, y, l.x, l.y) > 140)) break; }
      lugares.push({ x, y });
      this.mini.add(this.add.image(x, y, 'chispa').setTint(0xffe14d).setScale(1.2));
    }
    const opciones = Phaser.Utils.Array.Shuffle([n, n + 1, Math.max(1, n - 1) === n ? n + 2 : n - 1]);
    const botones = opciones.map((v, i) => {
      const x = W / 2 + (i - 1) * 240, y = H * 0.7;
      const c = this.add.circle(x, y, 80, 0xffffff).setStrokeStyle(8, 0x2b1838);
      const t = this.add.text(x, y + 4, String(v), estiloTexto(80, COLORES.tinta, '#ffffff')).setOrigin(0.5);
      this.mini.add([c, t]);
      return { x, y, v };
    });
    return {
      texto: '¿Cuántas estrellas hay?',
      toque: (p) => {
        const b = botones.find((q) => Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) < 95);
        if (!b) return;
        if (b.v === n) this.gano(); else this.perdio('¡Eran ' + n + '!');
      },
    };
  }

  mini_quieto() {
    const W = this.W, H = this.H;
    const img = this.add.image(W / 2, H * 0.68, fotoSquishy(this, 'bao_normal')).setOrigin(...ORIGEN_SQUISHY).setScale(0.55);
    const z = this.add.text(W / 2, H * 0.45, 'Zzz...', estiloTexto(70, '#ffffff')).setOrigin(0.5);
    this.mini.add([img, z]);
    this.tweens.add({ targets: z, y: z.y - 30, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
    return {
      texto: '¡Shh! No toques nada,\nel Bao duerme',
      toque: () => this.perdio('¡Lo despertaste!'),
      alTerminar: () => this.gano(),
    };
  }

  mini_iguales() {
    const W = this.W, H = this.H;
    const elegidos = Phaser.Utils.Array.Shuffle([...AMIGOS_ARCOIRIS]).slice(0, 4);
    const lista = Phaser.Utils.Array.Shuffle([elegidos[0], elegidos[0], elegidos[1], elegidos[2], elegidos[3]]);
    const cartas = lista.map((a, i) => {
      const x = W * (0.2 + (i % 3) * 0.3), y = H * (0.5 + Math.floor(i / 3) * 0.17) + (i >= 3 ? 0 : 0);
      const xx = i >= 3 ? W * (0.35 + (i - 3) * 0.3) : x;
      const fondo = this.add.rectangle(xx, y, 220, 220, 0xfff0f8).setStrokeStyle(8, 0xa33a6a);
      const im = this.add.image(xx, y + 80, fotoSquishy(this, a)).setOrigin(...ORIGEN_SQUISHY).setScale(0.32);
      this.mini.add([fondo, im]);
      return { a, x: xx, y, fondo, ok: false };
    });
    return {
      texto: '¡Tocá los dos iguales!',
      toque: (p) => {
        const c = cartas.find((q) => !q.ok && Math.abs(p.x - q.x) < 115 && Math.abs(p.y - q.y) < 115);
        if (!c) return;
        if (c.a !== elegidos[0]) { this.perdio('¡Ese no tiene pareja!'); return; }
        c.ok = true; c.fondo.setFillStyle(0xffe14d); Sonido.plop(); Vibrar.toque();
        if (cartas.filter((q) => q.ok).length === 2) this.gano();
      },
    };
  }

  transformar() {
    this.mini.removeAll(true);
    this.consigna.setVisible(false);
    this.gReloj.clear();
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 1 });
  }
}
