// =====================================================================
// PELEA FINAL DE LA TEMPORADA 2 · LA REINA CHICLE (4 fases, un corazón cada una)
//  1) Burbujas protectoras: la Reina está rodeada de burbujas de chicle que
//     giran. Tocalas para reventarlas (ella hace una nueva cada tanto).
//  2) Lluvia de chicle: mover a Roma con el dedo para esquivar. Calabazón
//     ayuda con su escudo de calabaza (3 usos).
//  3) Hechizo de estrella: repasar con el dedo una estrella y un corazón
//     mágicos para lanzarle el hechizo.
//  4) Súper apretón: apretarla con TODOS los dedos mientras los 28 amigos
//     rescatados ayudan. ¡Y se vuelve buena!
// =====================================================================
const BURBUJAS_REINA = 8;
const LLUVIA_SEGUNDOS = 25;
const HECHIZOS_REINA = ['estrella', 'corazon'];

class EscenaReina extends EscenaNivel {
  constructor() { super('reina'); }

  create() {
    this.montar({ nivelId: 'reina', numero: 29, corazones: 4, titulo: '¡Pelea final!\nReina Chicle', oscurecer: 0.25 });
    const W = this.W, H = this.H;
    this.fase = 0;
    this.baseY = H * 0.55;
    this.squishy = new Squishy(this, W / 2, this.baseY, 'reina', 0.85);
    this.squishy.habilitado = false;
    this.crearTexturas();
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    // Calabazón llega a ayudar
    this.cala = this.add.image(W * 0.86, H * 0.985, fotoSquishy(this, 'calabazon_bueno')).setOrigin(...ORIGEN_SQUISHY).setScale(0.3).setDepth(8);
    this.time.delayedCall(300, () => { this.reirse(); this.globo.decir('¡Jijiji! ¡Todos los squishies\nserán MÍOS! ¡Y pegajosos!', 3000); });
    this.time.delayedCall(3300, () => this.globo.decir('¡Vamos, Roma!\n¡Yo te ayudo!', 2000));
    this.time.delayedCall(3400, () => this.tweens.add({ targets: this.cala, y: this.cala.y - 60, duration: 200, yoyo: true, repeat: 1 }));
    this.time.delayedCall(5500, () => this.empezarFase1());
  }

  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 8 ? 2 : 1; }

  crearTexturas() {
    if (this.textures.exists('burbuja_reina')) return;
    let g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xff6fb5, 0.35); g.fillCircle(70, 70, 66);
    g.lineStyle(7, 0xff6fb5, 1); g.strokeCircle(70, 70, 64);
    g.fillStyle(0xffffff, 0.75); g.fillEllipse(48, 44, 34, 18);
    g.generateTexture('burbuja_reina', 140, 140); g.destroy();
    g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb8236f, 1); g.fillCircle(40, 52, 30); g.fillTriangle(16, 42, 64, 42, 40, 0);
    g.fillStyle(0xff6fb5, 1); g.fillCircle(40, 52, 24); g.fillTriangle(22, 44, 58, 44, 40, 8);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(32, 46, 7);
    g.generateTexture('gota_chicle', 80, 84); g.destroy();
  }

  reirse() {
    Sonido.risaMalvada();
    this.squishy.sacudir(0.8);
    this.tweens.add({ targets: this.squishy.img, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => this.squishy.img.setAngle(0) });
  }

  textoGrande(txt, color = COLORES.amarillo) {
    const t = this.add.text(this.W / 2, this.H * 0.3, txt, estiloTexto(84, color, '#5a1f00', { align: 'center' })).setOrigin(0.5).setDepth(60).setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 350, ease: 'Back.Out', hold: 1000, yoyo: true, onComplete: () => t.destroy() });
  }

  centroReina() { const img = this.squishy.img; return { x: img.x, y: img.y + this.squishy.centro.y * img.scaleY }; }

  // ===================== FASE 1: BURBUJAS PROTECTORAS =====================
  empezarFase1() {
    this.fase = 1;
    this.textoGrande('¡Reventá sus\nburbujas!');
    this.globo.decir('Tocá las burbujas que\nla protegen. ¡Rápido,\nque hace más!', 2800);
    this.burbujas = [];
    this.giro = 0;
    for (let k = 0; k < BURBUJAS_REINA; k++) this.nuevaBurbuja(k / BURBUJAS_REINA * Math.PI * 2);
    this.proximaBurbuja = 2.6;
    this.tocarFase1 = (p) => this.reventar(p);
    this.input.on('pointerdown', this.tocarFase1);
    this.cartelBurbujas = this.add.text(this.W / 2, this.H * 0.265, '', estiloTexto(50)).setOrigin(0.5).setDepth(30);
  }

  nuevaBurbuja(ang) {
    const img = this.add.image(0, 0, 'burbuja_reina').setDepth(12).setScale(0);
    this.tweens.add({ targets: img, scale: 1.1, duration: 300, ease: 'Back.Out' });
    this.burbujas.push({ img, ang });
  }

  actualizarFase1(dt) {
    const c = this.centroReina(), n = this.burbujas.length;
    this.giro += dt * (0.7 + (BURBUJAS_REINA - n) * 0.12) * dif().vel;
    this.burbujas.forEach((b) => {
      const a = b.ang + this.giro;
      b.img.setPosition(c.x + Math.cos(a) * 330, c.y + Math.sin(a) * 250);
    });
    this.cartelBurbujas.setText('Burbujas: ' + n);
    // la Reina hace una burbuja nueva cada tanto
    this.proximaBurbuja -= dt;
    if (this.proximaBurbuja <= 0 && n > 0 && n < BURBUJAS_REINA) {
      this.proximaBurbuja = 2.6 * dif().tiempo;
      // en el hueco más grande
      const angs = this.burbujas.map((b) => ((b.ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).sort((x, y) => x - y);
      let mejor = 0, hueco = 0;
      angs.forEach((a, i) => { const sig = i + 1 < angs.length ? angs[i + 1] : angs[0] + Math.PI * 2; if (sig - a > hueco) { hueco = sig - a; mejor = a + hueco / 2; } });
      this.nuevaBurbuja(mejor);
      Sonido.tono({ tipo: 'sine', de: 300, a: 600, dur: 0.15, vol: 0.12 });
      this.squishy.sacudir(0.4);
    }
  }

  reventar(p) {
    Sonido.despertar();
    if (this.fase !== 1) return;
    const b = this.burbujas.find((q) => Phaser.Math.Distance.Between(p.x, p.y, q.img.x, q.img.y) < 95);
    if (!b) return;
    Phaser.Utils.Array.Remove(this.burbujas, b);
    Sonido.plop(); Vibrar.toque();
    brillitos(this, b.img.x, b.img.y, 10, [0xff6fb5, 0xffffff]);
    this.tweens.add({ targets: b.img, scale: 1.6, alpha: 0, duration: 150, onComplete: () => b.img.destroy() });
    if (!this.burbujas.length) this.terminarFase1();
  }

  terminarFase1() {
    this.fase = 0;
    this.input.off('pointerdown', this.tocarFase1);
    this.cartelBurbujas.destroy();
    this.llenarCorazon();
    this.globo.decir('¡Mis burbujas! ¡Ahora vas\na ver mi lluvia de chicle!', 2400);
    this.reirse();
    this.time.delayedCall(2600, () => this.empezarFase2());
  }

  // ===================== FASE 2: LLUVIA DE CHICLE =====================
  empezarFase2() {
    const W = this.W, H = this.H;
    this.fase = 2;
    this.textoGrande('¡Esquivá el chicle!');
    this.globo.cont.setPosition(W * 0.5, H * 0.62);
    this.globo.decir('Mové a Roma con el dedo.\n¡Calabazón te cubre\ncon su escudo!', 3000);
    this.roma.spr.setPosition(W / 2, H * 0.97).setScale(0.55);
    this.roma.escalaBase = 0.55;
    if (this.roma.tweenResp) this.roma.tweenResp.stop();
    this.romaX = W / 2;
    this.invulnerable = 0;
    this.restante = LLUVIA_SEGUNDOS;
    this.proximaGota = 1.3;
    this.gotas = [];
    this.textoTiempo = this.add.text(W / 2, H * 0.265, '', estiloTexto(54)).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: this.squishy.img, y: H * 0.47, scale: 0.7, duration: 500 });
    this.mover = (p) => { if (p.isDown && this.fase === 2) this.romaX = Phaser.Math.Clamp(p.x, 110, W - 110); };
    this.input.on('pointerdown', this.mover);
    this.input.on('pointermove', this.mover);
    // el escudo de Calabazón (3 usos)
    this.usosEscudo = 3; this.escudoActivo = 0;
    this.escudo = this.add.circle(0, 0, 200).setStrokeStyle(10, 0xffa53a, 0.9).setFillStyle(0xffa53a, 0.18).setDepth(25).setVisible(false);
    this.tweens.add({ targets: this.cala, x: W - 120, y: H * 0.86, duration: 400 });
    this.cala.setDepth(40);
    this.textoEscudo = this.add.text(W - 120, H * 0.86 + 50, 'Escudo x3', estiloTexto(38)).setOrigin(0.5).setDepth(41);
    this.cala.setInteractive({ useHandCursor: true });
    this.cala.on('pointerdown', (_p, _x, _y, ev) => { ev && ev.stopPropagation && ev.stopPropagation(); this.usarEscudo(); });
  }

  usarEscudo() {
    if (this.fase !== 2 || this.usosEscudo <= 0 || this.escudoActivo > 0) return;
    this.usosEscudo--;
    this.escudoActivo = 3;
    this.textoEscudo.setText('Escudo x' + this.usosEscudo);
    if (!this.usosEscudo) this.cala.setAlpha(0.5);
    Sonido.magia(); Vibrar.soltar();
    this.tweens.add({ targets: this.cala, scale: 0.36, duration: 120, yoyo: true });
    this.escudo.setVisible(true).setScale(0.3);
    this.tweens.add({ targets: this.escudo, scale: 1, duration: 300, ease: 'Back.Out' });
  }

  actualizarFase2(dt) {
    const W = this.W, H = this.H, roma = this.roma.spr;
    const dx = this.romaX - roma.x;
    roma.x += Phaser.Math.Clamp(dx, -1700 * dt, 1700 * dt);
    if (Math.abs(dx) > 4) { roma.setFlipX(dx < 0); this.roma.ponerPose(Math.floor(this.time.now / 150) % 2 ? 'paso1' : 'paso2'); }
    else if (!this.roma.ocupada) this.roma.ponerPose('quieta');
    this.escudo.setPosition(roma.x, roma.y - 170).setVisible(this.escudoActivo > 0);
    this.escudoActivo = Math.max(0, this.escudoActivo - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    roma.setAlpha(this.invulnerable > 0 ? 0.5 + 0.5 * Math.sin(this.time.now / 50) : 1);
    // la Reina va y viene tirando chicle
    this.squishy.img.x = W / 2 + Math.sin(this.time.now / 800) * W * 0.28;
    this.restante -= dt;
    this.textoTiempo.setText('¡Aguantá! ' + Math.max(0, Math.ceil(this.restante)));
    this.proximaGota -= dt;
    const avance = 1 - this.restante / LLUVIA_SEGUNDOS;
    if (this.proximaGota <= 0) { this.nuevaGota(); this.proximaGota = (0.7 - avance * 0.35) * dif().tiempo; }
    for (const g of [...this.gotas]) {
      g.t += dt; g.vy += 1300 * dt; g.y += g.vy * dt;
      g.img.y = g.y; g.img.x = g.x0 + (g.x1 - g.x0) * Math.min(1, g.t / 1.1);
      const golpe = Math.abs(g.img.x - roma.x) < 95 && g.img.y > roma.y - 330 && g.img.y < roma.y - 20;
      if (golpe && this.escudoActivo > 0) { brillitos(this, g.img.x, g.img.y, 6, [0xffa53a, 0xffffff]); Sonido.plop(); this.sacarGota(g); continue; }
      if (golpe && this.invulnerable <= 0) {
        this.invulnerable = 1.2; this.fallos++;
        Sonido.buu(); Vibrar.v([80, 40, 80]);
        this.roma.sorprenderse(500);
        const m = this.add.image(g.img.x, g.img.y, 'gota_chicle').setScale(2.2).setDepth(50).setAlpha(0.8);
        this.tweens.add({ targets: m, alpha: 0, scale: 2.8, duration: 700, onComplete: () => m.destroy() });
        this.sacarGota(g); continue;
      }
      if (g.img.y > H + 60) this.sacarGota(g);
    }
    if (this.restante <= 0) this.terminarFase2();
  }

  nuevaGota() {
    const W = this.W, img = this.squishy.img;
    const haciaRoma = Math.random() < 0.4;
    const x = haciaRoma ? Phaser.Math.Clamp(this.roma.spr.x + Phaser.Math.Between(-60, 60), 60, W - 60) : Phaser.Math.Between(60, W - 60);
    const g = this.add.image(img.x + Phaser.Math.Between(-80, 80), img.y - 80, 'gota_chicle').setDepth(15).setScale(0.3);
    this.tweens.add({ targets: g, scale: 1, duration: 250 });
    this.gotas.push({ img: g, x0: g.x, x1: x, t: 0, vy: -250, y: g.y });
  }

  sacarGota(g) { g.img.destroy(); this.gotas = this.gotas.filter((x) => x !== g); }

  terminarFase2() {
    this.fase = 0;
    this.gotas.forEach((g) => g.img.destroy()); this.gotas = [];
    this.textoTiempo.destroy(); this.textoEscudo.destroy(); this.escudo.destroy();
    this.cala.disableInteractive().setAlpha(1);
    this.input.off('pointerdown', this.mover); this.input.off('pointermove', this.mover);
    this.llenarCorazon();
    this.roma.ponerPose('quieta'); this.roma.spr.setAlpha(1).setFlipX(false);
    this.tweens.add({ targets: this.roma.spr, x: this.W * 0.17, y: this.H * 0.985, scale: 0.62, duration: 600 });
    this.roma.escalaBase = 0.62;
    this.tweens.add({ targets: this.cala, x: this.W * 0.86, y: this.H * 0.985, duration: 600 });
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.globo.decir('¡Roma! Hagamos un hechizo\nde estrellas: dibujalo\ncon el dedo', 3000);
    this.time.delayedCall(3000, () => this.empezarFase3());
  }

  // ===================== FASE 3: HECHIZO DE ESTRELLA =====================
  empezarFase3() {
    this.fase = 3;
    this.hechizo = 0;
    this.textoGrande('¡Dibujá el hechizo!');
    this.tweens.add({ targets: this.squishy.img, x: this.W / 2, y: this.H * 0.4, scale: 0.55, duration: 500 });
    this.gGuia = this.add.graphics().setDepth(30);
    this.gTrazo = this.add.graphics().setDepth(31);
    this.marca = this.add.circle(0, 0, 36, 0x7dff9a).setStrokeStyle(8, 0xffffff).setDepth(32);
    this.tweens.add({ targets: this.marca, scale: 1.25, duration: 450, yoyo: true, repeat: -1 });
    this.trazar = (p) => this.empezarTrazo(p);
    this.seguirTrazo = (p) => { if (p.isDown && this.trazando) this.seguir(p); };
    this.soltarTrazo = () => { this.trazando = false; };
    this.input.on('pointerdown', this.trazar);
    this.input.on('pointermove', this.seguirTrazo);
    this.input.on('pointerup', this.soltarTrazo);
    this.nuevoHechizo();
  }

  puntosHechizo(nombre) {
    const cx = this.W / 2, cy = this.H * 0.66, R = Math.min(this.W * 0.34, this.H * 0.17);
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      let x, y;
      if (nombre === 'estrella') {
        const k = t * 10, i0 = Math.floor(k) % 10, f = k - Math.floor(k);
        const p = (j) => { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 0.42 : 1; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; };
        const a = p(i0), b = p((i0 + 1) % 10);
        x = a.x + (b.x - a.x) * f; y = a.y + (b.y - a.y) * f;
      } else {
        const a = t * Math.PI * 2;
        x = 16 * Math.sin(a) ** 3 / 17; y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
      }
      pts.push({ x: cx + x * R, y: cy + y * R });
    }
    const parejos = [pts[0]];
    for (const q of pts) { const u = parejos[parejos.length - 1]; const d = Phaser.Math.Distance.Between(u.x, u.y, q.x, q.y); if (d >= 12) { const n = Math.floor(d / 12); for (let k = 1; k <= n; k++) parejos.push({ x: u.x + (q.x - u.x) * k / n, y: u.y + (q.y - u.y) * k / n }); } }
    return parejos;
  }

  nuevoHechizo() {
    this.puntos = this.puntosHechizo(HECHIZOS_REINA[this.hechizo]);
    this.avance = 0; this.seguro = 0; this.trazando = false; this.trazoListo = false;
    this.marca.setPosition(this.puntos[0].x, this.puntos[0].y).setVisible(true);
    this.dibujarHechizo();
  }

  dibujarHechizo() {
    const g = this.gGuia, t = this.gTrazo, P = this.puntos;
    g.clear(); t.clear();
    for (let i = 0; i < P.length; i += 3) { g.fillStyle(0xffffff, 0.9); g.fillCircle(P[i].x, P[i].y, 9); }
    if (this.avance > 0) {
      t.lineStyle(34, 0xffe14d, 0.35); t.strokePoints(P.slice(0, this.avance + 1), false);
      t.lineStyle(16, 0xfff6c0, 1); t.strokePoints(P.slice(0, this.avance + 1), false);
    }
  }

  empezarTrazo(p) {
    Sonido.despertar();
    if (this.fase !== 3 || this.trazoListo) return;
    const q = this.puntos[this.avance];
    if (Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) < 110) { this.trazando = true; this.marca.setVisible(false); this.globo.ocultar(); }
  }

  seguir(p) {
    const P = this.puntos;
    let mejor = -1, d = Infinity;
    for (let i = this.avance; i < Math.min(P.length, this.avance + 14); i++) { const dd = Phaser.Math.Distance.Between(p.x, p.y, P[i].x, P[i].y); if (dd < d) { d = dd; mejor = i; } }
    if (d > 90) {
      if (P.slice(this.avance, this.avance + 30).every((q) => Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) > 130)) {
        this.trazando = false; this.fallos++;
        this.globo.decir('¡Te saliste!\nSeguí desde lo amarillo', 1600);
        Sonido.buu(); this.avance = this.seguro; this.dibujarHechizo();
        this.marca.setPosition(P[this.avance].x, P[this.avance].y).setVisible(true);
      }
      return;
    }
    if (mejor > this.avance) {
      if (Math.floor(mejor / 10) !== Math.floor(this.avance / 10)) { Vibrar.v(8); Sonido.tono({ tipo: 'triangle', de: 500 + (mejor / P.length) * 700, dur: 0.05, vol: 0.1 }); }
      this.avance = mejor;
      if (this.avance - this.seguro > P.length / 4) this.seguro = this.avance;
      this.dibujarHechizo();
      if (this.avance >= P.length - 3) this.hechizoListo();
    }
  }

  hechizoListo() {
    this.trazoListo = true; this.trazando = false;
    Sonido.magia(); Vibrar.soltar();
    // el hechizo vuela hacia la Reina
    const c = this.centroReina();
    const rayo = this.add.image(this.W / 2, this.H * 0.66, 'chispa').setTint(0xffe14d).setScale(3).setDepth(40);
    this.tweens.add({ targets: rayo, x: c.x, y: c.y, scale: 1, angle: 720, duration: 500, ease: 'Quad.In', onComplete: () => {
      rayo.destroy(); destello(this, 300); brillitos(this, c.x, c.y, 30);
      this.squishy.sacudir(1.5); sacudirPantalla(this, 400, 16); Sonido.buu();
    } });
    this.hechizo++;
    this.time.delayedCall(1200, () => {
      if (this.hechizo >= HECHIZOS_REINA.length) { this.terminarFase3(); return; }
      this.globo.decir('¡Le dio! ¡Otro más:\nun corazón!', 1800);
      this.nuevoHechizo();
    });
  }

  terminarFase3() {
    this.fase = 0;
    this.input.off('pointerdown', this.trazar); this.input.off('pointermove', this.seguirTrazo); this.input.off('pointerup', this.soltarTrazo);
    this.gGuia.destroy(); this.gTrazo.destroy(); this.marca.destroy();
    this.llenarCorazon();
    this.globo.decir('¡NOOO! ¡Me pongo\nGIGANTE de chicle!', 2200);
    this.reirse();
    this.time.delayedCall(1900, () => this.empezarFase4());
  }

  // ===================== FASE 4: SÚPER APRETÓN =====================
  empezarFase4() {
    const W = this.W, H = this.H;
    this.fase = 4;
    this.apreton = 0;
    const img = this.squishy.img;
    this.tweens.add({ targets: img, x: W / 2, y: H * 0.7, scale: 1.25, duration: 900, ease: 'Back.Out' });
    sacudirPantalla(this, 700, 26);
    Sonido.risaMalvada();
    this.squishy.habilitado = true;
    this.squishy.alApretar = () => { Sonido.apretar(); };
    this.squishy.alSoltar = () => {};
    this.globo.cont.setPosition(W * 0.56, H * 0.86);
    this.time.delayedCall(900, () => {
      this.textoGrande('¡Apretala con\nTODOS los dedos!', '#ff7eb6');
      this.globo.decir('¡Todos los amigos\nte ayudan!', 2600);
    });
    // los 28 amigos rescatados (todos menos ella) vienen a ayudar: columnas a los costados
    const amigos = NIVELES.filter((n) => n.id !== 'reina').map((n) => n.buena);
    this.amigos = amigos.map((a, i) => {
      const lado = i % 2, fila = Math.floor(i / 2);
      const x = lado ? W * (0.95 - (fila % 2) * 0.07) : W * (0.05 + (fila % 2) * 0.07);
      const y = H * (0.3 + fila * 0.045);
      const im = this.add.image(x, H + 200, fotoSquishy(this, a)).setOrigin(...ORIGEN_SQUISHY).setScale(0.15).setDepth(9);
      this.tweens.add({ targets: im, y, duration: 600, delay: 300 + i * 60, ease: 'Back.Out' });
      return im;
    });
    this.tweens.add({ targets: this.cala, x: W * 0.5, y: H * 0.985, scale: 0.26, duration: 600 });
    this.gApreton = this.add.graphics().setDepth(20);
    this.textoDedos = this.add.text(W / 2, H * 0.36, '', estiloTexto(60)).setOrigin(0.5).setDepth(20);
    this.ultimoAyudan = 0;
  }

  dedosEncima() {
    const c = this.centroReina();
    return this.input.manager.pointers.filter((p) => p.isDown && Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y) < 380).length;
  }

  actualizarFase4(dt) {
    const W = this.W, H = this.H;
    const dedos = this.dedosEncima();
    const velocidad = [0, 0.055, 0.14, 0.24][Math.min(dedos, 3)];
    this.apreton = Phaser.Math.Clamp(this.apreton + (dedos ? velocidad : -0.04) * dt, 0, 1);
    this.textoDedos.setText(dedos === 0 ? '' : dedos === 1 ? '¡1 dedo! ¡Poné más!' : dedos === 2 ? '¡2 dedos! ¡Más fuerte!' : '¡' + dedos + ' dedos! ¡SÚPER!');
    if (dedos >= 2 && this.time.now - (this._vib || 0) > 350) { this._vib = this.time.now; Vibrar.v(40); }
    if (dedos && this.time.now - this.ultimoAyudan > 250) {
      this.ultimoAyudan = this.time.now;
      const a = Phaser.Utils.Array.GetRandom(this.amigos);
      if (!this.tweens.isTweening(a)) this.tweens.add({ targets: a, y: a.y - 40, duration: 140, yoyo: true, ease: 'Quad.Out' });
    }
    const g = this.gApreton, x0 = W * 0.12, y = H * 0.27, w = W * 0.76, h = 50;
    g.clear();
    g.fillStyle(0x2a0f4f, 1); g.fillRoundedRect(x0 - 8, y - 8, w + 16, h + 16, 30);
    g.fillStyle(0x4a3070, 1); g.fillRoundedRect(x0, y, w, h, 24);
    if (this.apreton > 0.02) { g.fillStyle(0xff7eb6, 1); g.fillRoundedRect(x0, y, Math.max(48, w * this.apreton), h, 24); }
    if (this.apreton >= 1) this.terminarFase4();
  }

  terminarFase4() {
    this.fase = 0;
    this.gApreton.clear(); this.textoDedos.destroy();
    this.llenarCorazon();
    this.amigos.forEach((a, i) => this.tweens.add({ targets: a, y: a.y - 60, duration: 200, yoyo: true, repeat: 3, delay: i * 30 }));
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.68, escala: 1.1 });
    this.time.delayedCall(1700, () => this.globo.decir('¡Perdón, Roma! Sólo quería\namigos... ¿Jugamos todos\njuntos? ¡Sin chicle!'));
  }

  botonesFinales() {
    const W = this.W, H = this.H;
    const b = boton(this, W / 2, H * 0.33, '¡Ver el final!', () => irAEscena(this, 'final2'), { ancho: 560, alto: 150, tam: 70 });
    this.tweens.add({ targets: b, scale: 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  actualizar(dt) {
    if (this.ganado) return;
    if (this.fase === 1) this.actualizarFase1(dt);
    else if (this.fase === 2) this.actualizarFase2(dt);
    else if (this.fase === 4) this.actualizarFase4(dt);
  }
}
