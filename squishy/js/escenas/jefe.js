// =====================================================================
// PELEA FINAL · CALABAZÓN (3 fases, un corazón por fase)
//  1) Lluvia de baba: mover a Roma con el dedo para esquivar las gotas.
//     Poder del Bao: ESCUDO (3 usos).
//  2) Puntos débiles: con la gomera, pegarle a la estrellita que brilla
//     en Calabazón. Poder del Murciélago: guía de puntería completa.
//  3) Súper apretón: Calabazón se pone GIGANTE. Apretarlo con TODOS los
//     dedos a la vez (con más dedos se llena más rápido) mientras los
//     amigos rescatados ayudan. ¡Y se vuelve bueno!
// =====================================================================
const FASE1_SEGUNDOS = 18;
const FASE2_ESTRELLAS = 4;

class EscenaJefe extends EscenaNivel {
  constructor() { super('jefe'); }

  create() {
    this.montar({ nivelId: 'calabazon', numero: 9, corazones: 3, titulo: '¡Pelea final!\nCalabazón', oscurecer: 0.45 });
    const W = this.W, H = this.H;
    this.fase = 0;
    this.baseY = H * 0.43;
    this.squishy = new Squishy(this, W / 2, this.baseY, 'calabazon', 0.8);
    this.squishy.habilitado = false;
    this.gotas = [];
    if (!this.textures.exists('gota')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x4f1a82, 1); g.fillCircle(40, 52, 30); g.fillTriangle(16, 42, 64, 42, 40, 0);
      g.fillStyle(0x8b3fd0, 1); g.fillCircle(40, 52, 24); g.fillTriangle(22, 44, 58, 44, 40, 8);
      g.fillStyle(0xffffff, 0.6); g.fillCircle(32, 46, 7);
      g.generateTexture('gota', 80, 84); g.destroy();
    }
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));

    // Presentación
    this.time.delayedCall(300, () => { this.reirse(); this.globo.decir('¡JAJAJA! ¿Rescataste\na todos mis squishies?\n¡Ahora vas a ver, Roma!', 3000); });
    this.time.delayedCall(3400, () => this.empezarFase1());
  }

  estrellas() { return this.fallos <= 3 ? 3 : this.fallos <= 7 ? 2 : 1; }

  reirse() {
    Sonido.risaMalvada();
    this.squishy.sacudir(0.8);
    this.tweens.add({ targets: this.squishy.img, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => this.squishy.img.setAngle(0) });
  }

  textoGrande(txt, color = COLORES.amarillo) {
    const t = this.add.text(this.W / 2, this.H * 0.3, txt, estiloTexto(90, color, '#5a1f00')).setOrigin(0.5).setDepth(60).setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 350, ease: 'Back.Out', hold: 900, yoyo: true, onComplete: () => t.destroy() });
  }

  // ===================== FASE 1: LLUVIA DE BABA =====================
  empezarFase1() {
    const W = this.W, H = this.H;
    this.fase = 1;
    this.textoGrande('¡Esquivá la baba!');
    this.globo.decir('Mové a Roma con el dedo.\nSi te tapa mucha baba,\n¡usá el escudo del Bao!', 3000);
    this.globo.cont.setPosition(W * 0.5, H * 0.62);
    // Roma se pone en el medio y se mueve con el dedo
    this.roma.spr.setPosition(W / 2, H * 0.97).setScale(0.55);
    this.roma.escalaBase = 0.55;
    if (this.roma.tweenResp) this.roma.tweenResp.stop();
    this.romaX = W / 2;
    this.invulnerable = 0;
    this.restante = FASE1_SEGUNDOS;
    this.proximaGota = 1.2;
    this.textoTiempo = this.add.text(W / 2, H * 0.265, '', estiloTexto(54)).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: this.squishy.img, y: H * 0.48, duration: 500 });
    this.mover = (p) => { if (p.isDown && this.fase === 1) this.romaX = Phaser.Math.Clamp(p.x, 110, W - 110); };
    this.input.on('pointerdown', this.mover);
    this.input.on('pointermove', this.mover);

    // Escudo del Bao (3 usos)
    this.usosEscudo = 3;
    this.escudoActivo = 0;
    this.burbuja = this.add.circle(0, 0, 200).setStrokeStyle(10, 0x9be7ff, 0.9).setFillStyle(0x9be7ff, 0.18).setDepth(25).setVisible(false);
    const b = this.add.container(W - 120, H * 0.84).setDepth(40);
    const g = this.add.graphics();
    g.fillStyle(0x2a0f4f, 1); g.fillCircle(0, 8, 95); g.fillStyle(0x9be7ff, 1); g.fillCircle(0, 0, 95);
    b.add([g, this.add.image(0, 45, fotoSquishy(this, 'bao_normal')).setOrigin(...ORIGEN_SQUISHY).setScale(0.3)]);
    this.textoEscudo = this.add.text(0, 120, 'Escudo x3', estiloTexto(38)).setOrigin(0.5);
    b.add(this.textoEscudo);
    b.setSize(200, 200).setInteractive({ useHandCursor: true });
    b.on('pointerdown', (p, lx, ly, ev) => { ev && ev.stopPropagation && ev.stopPropagation(); this.usarEscudo(); });
    this.botonEscudo = b;
  }

  usarEscudo() {
    if (this.fase !== 1 || this.usosEscudo <= 0 || this.escudoActivo > 0) return;
    this.usosEscudo--;
    this.escudoActivo = 3;
    this.textoEscudo.setText('Escudo x' + this.usosEscudo);
    if (!this.usosEscudo) this.botonEscudo.setAlpha(0.4);
    Sonido.magia(); Vibrar.soltar();
    this.burbuja.setVisible(true).setScale(0.3);
    this.tweens.add({ targets: this.burbuja, scale: 1, duration: 300, ease: 'Back.Out' });
  }

  nuevaGota() {
    const W = this.W, img = this.squishy.img;
    const haciaRoma = Math.random() < 0.35;
    const x = haciaRoma ? Phaser.Math.Clamp(this.roma.spr.x + Phaser.Math.Between(-60, 60), 60, W - 60) : Phaser.Math.Between(60, W - 60);
    const g = this.add.image(img.x + Phaser.Math.Between(-80, 80), img.y - 80, 'gota').setDepth(15).setScale(0.3);
    this.tweens.add({ targets: g, scale: 1, duration: 250 });
    this.gotas.push({ img: g, x0: g.x, x1: x, t: 0, vy: -250, y: g.y });
    if (Math.random() < 0.3) this.squishy.sacudir(0.3);
  }

  actualizarFase1(dt) {
    const W = this.W, H = this.H, roma = this.roma.spr;
    // Roma sigue al dedo
    const dx = this.romaX - roma.x;
    roma.x += Phaser.Math.Clamp(dx, -1700 * dt, 1700 * dt);
    if (Math.abs(dx) > 4) { roma.setFlipX(dx < 0); this.roma.ponerPose(Math.floor(this.time.now / 150) % 2 ? 'paso1' : 'paso2'); }
    else if (!this.roma.ocupada) this.roma.ponerPose('quieta');
    this.burbuja.setPosition(roma.x, roma.y - 170).setVisible(this.escudoActivo > 0);
    this.escudoActivo = Math.max(0, this.escudoActivo - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    roma.setAlpha(this.invulnerable > 0 ? 0.5 + 0.5 * Math.sin(this.time.now / 50) : 1);

    // Calabazón se mueve y tira gotas, cada vez más seguido
    this.squishy.img.x = W / 2 + Math.sin(this.time.now / 900) * W * 0.25;
    this.restante -= dt;
    this.textoTiempo.setText('¡Aguantá! ' + Math.max(0, Math.ceil(this.restante)));
    this.proximaGota -= dt;
    const avance = 1 - this.restante / FASE1_SEGUNDOS;
    if (this.proximaGota <= 0) { this.nuevaGota(); this.proximaGota = (0.75 - avance * 0.4) * dif().tiempo; }

    for (const g of [...this.gotas]) {
      g.t += dt;
      g.vy += 1300 * dt;
      g.y += g.vy * dt;
      g.img.y = g.y; g.img.x = g.x0 + (g.x1 - g.x0) * Math.min(1, g.t / 1.1);
      const golpeRoma = Math.abs(g.img.x - roma.x) < 95 && g.img.y > roma.y - 330 && g.img.y < roma.y - 20;
      if (golpeRoma && this.escudoActivo > 0 && Phaser.Math.Distance.Between(g.img.x, g.img.y, roma.x, roma.y - 170) < 215) {
        brillitos(this, g.img.x, g.img.y, 6, [0x9be7ff, 0xffffff]); Sonido.plop();
        this.sacarGota(g); continue;
      }
      if (golpeRoma && this.invulnerable <= 0) {
        this.invulnerable = 1.2;
        this.fallos++;
        Sonido.buu(); Vibrar.v([80, 40, 80]);
        this.roma.sorprenderse(500);
        this.manchaPantalla(g.img.x, g.img.y);
        this.sacarGota(g); continue;
      }
      if (g.img.y > H + 60) { this.sacarGota(g); }
    }
    if (this.restante <= 0) this.terminarFase1();
  }

  sacarGota(g) { g.img.destroy(); this.gotas = this.gotas.filter((x) => x !== g); }

  manchaPantalla(x, y) {
    const m = this.add.image(x, y, 'gota').setScale(2.2).setDepth(50).setAlpha(0.8);
    this.tweens.add({ targets: m, alpha: 0, scale: 2.8, duration: 700, onComplete: () => m.destroy() });
  }

  terminarFase1() {
    this.fase = 0;
    this.gotas.forEach((g) => g.img.destroy()); this.gotas = [];
    this.textoTiempo.destroy(); this.botonEscudo.destroy(); this.burbuja.destroy();
    this.input.off('pointerdown', this.mover); this.input.off('pointermove', this.mover);
    this.llenarCorazon();
    this.roma.ponerPose('quieta'); this.roma.spr.setAlpha(1).setFlipX(false);
    this.globo.decir('¡Uf, uf! Me cansé...\n¡Pero todavía no ganaste!', 2400);
    this.reirse();
    this.tweens.add({ targets: this.roma.spr, x: this.W * 0.17, y: this.H * 0.985, scale: 0.62, duration: 600 });
    this.roma.escalaBase = 0.62;
    this.time.delayedCall(2600, () => this.empezarFase2());
  }

  // ===================== FASE 2: PUNTOS DÉBILES =====================
  empezarFase2() {
    const W = this.W, H = this.H;
    this.fase = 2;
    this.pegadas = 0;
    this.textoGrande('¡Pegale a la estrella!');
    // Poder del Murciélago: guía completa
    const murci = this.add.image(W * 0.78, H * 0.74, fotoSquishy(this, 'murcielago_normal')).setOrigin(...ORIGEN_SQUISHY).setScale(0.3).setDepth(35);
    this.tweens.add({ targets: murci, y: murci.y - 30, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.murci = murci;
    this.globo.cont.setPosition(W * 0.56, H * 0.62);
    this.globo.decir('¡El Murciélago te muestra\ndónde va a caer el caramelo!', 2800);
    this.gomera = new Gomera(this, W / 2, H * 0.8, {
      guia: 28,
      alImpactar: (p) => this.impactoFase2(p),
      alPerder: () => { if (this.fase === 2) { this.fallos++; Sonido.risaMalvada(); } },
    });
    this.tweens.add({ targets: this.squishy.img, y: H * 0.5, duration: 400 });
    this.estrella = this.add.image(0, 0, 'chispa').setTint(0xffe14d).setDepth(12).setScale(1.3);
    this.tweens.add({ targets: this.estrella, scale: 1.7, angle: 90, duration: 500, yoyo: true, repeat: -1 });
    this.nuevaEstrella();
  }

  nuevaEstrella() {
    // en la cara y los costados (nunca arriba de todo), para que se pueda apuntar derecho desde abajo
    const lugares = [[-120, -120], [120, -120], [0, -150], [-165, -60], [165, -60], [0, -60]];
    const [dx, dy] = Phaser.Utils.Array.GetRandom(lugares.filter((l) => !this.lugarEstrella || l !== this.lugarEstrella));
    this.lugarEstrella = [dx, dy];
    this.estrella.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.estrella, alpha: 1, duration: 300 });
  }

  posEstrella() {
    const img = this.squishy.img, k = img.scaleX / 0.8;
    return { x: img.x + this.lugarEstrella[0] * k, y: img.y + this.lugarEstrella[1] * k };
  }

  actualizarFase2(dt) {
    // se mueve de lado a lado; después de cada estrella queda mareado y quieto un ratito
    this.mareado = Math.max(0, (this.mareado || 0) - dt);
    if (this.mareado <= 0) {
      this.vaiven = (this.vaiven || 0) + dt * 0.9 * dif().vel;
      this.squishy.img.x = this.W / 2 + Math.sin(this.vaiven) * this.W * 0.22;
      this.squishy.img.setAngle(0);
    } else {
      this.squishy.img.setAngle(Math.sin(this.time.now / 70) * 5);   // se tambalea, mareado
    }
    const p = this.posEstrella();
    this.estrella.setPosition(p.x, p.y);
  }

  impactoFase2(p) {
    if (this.fase !== 2) return false;
    const e = this.posEstrella();
    if (Phaser.Math.Distance.Between(p.img.x, p.img.y, e.x, e.y) < 110) {
      this.mareado = 1.6 * dif().tiempo;
      this.pegadas++;
      brillitos(this, e.x, e.y, 22);
      Sonido.soltar(); Vibrar.soltar();
      this.squishy.sacudir(1.4);
      this.tweens.add({ targets: this.squishy.img, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => this.squishy.img.setAngle(0) });
      if (this.pegadas >= FASE2_ESTRELLAS) { this.terminarFase2(); return true; }
      this.estrella.setVisible(false);
      this.globo.decir(this.pegadas === 1 ? '¡Lo mareaste! Aprovechá\nque se quedó quieto' : Phaser.Utils.Array.GetRandom(['¡Ay! ¡Eso dolió!', '¡No vale!', '¡Grrr!']), 1500);
      this.time.delayedCall(500, () => this.nuevaEstrella());
      return true;
    }
    // le pegó a Calabazón pero no a la estrella: hace "boing" y el caramelo sigue de largo (no rebota)
    const img = this.squishy.img;
    if (!p.tocoCalabaza && Phaser.Math.Distance.Between(p.img.x, p.img.y, img.x, img.y + this.squishy.centro.y * img.scaleY) < 190) {
      p.tocoCalabaza = true;
      Sonido.tono({ tipo: 'sine', de: 200, a: 500, dur: 0.15, vol: 0.12 });
      this.squishy.sacudir(0.3);
    }
    return false;
  }

  terminarFase2() {
    this.fase = 0;
    this.gomera.ocultar();
    this.estrella.destroy();
    this.tweens.killTweensOf(this.murci); this.murci.destroy();
    this.llenarCorazon();
    this.globo.decir('¡NOOO! Ahora me pongo\n¡GIGANTE!', 2200);
    this.reirse();
    this.time.delayedCall(1800, () => this.empezarFase3());
  }

  // ===================== FASE 3: SÚPER APRETÓN =====================
  empezarFase3() {
    const W = this.W, H = this.H;
    this.fase = 3;
    this.apreton = 0;
    const img = this.squishy.img;
    this.tweens.add({ targets: img, x: W / 2, y: H * 0.68, scale: 1.25, duration: 900, ease: 'Back.Out' });
    sacudirPantalla(this, 700, 26);
    Sonido.risaMalvada();
    this.squishy.habilitado = true;
    this.squishy.alApretar = () => { Sonido.apretar(); };
    this.squishy.alSoltar = () => {};
    this.globo.cont.setPosition(W * 0.56, H * 0.85);
    this.time.delayedCall(900, () => {
      this.textoGrande('¡Apretalo con\nTODOS los dedos!', '#ff7eb6');
      this.globo.decir('¡Usá dos, tres dedos...\ncuantos más, mejor!', 3000);
    });
    // Los amigos rescatados vienen a ayudar
    const amigos = ['bao_normal', 'dumpling_normal', 'manteca_normal', 'gatito_normal', 'murcielago_normal', 'gelatina_normal', 'arana_normal', 'caramelo_normal'];
    this.amigos = amigos.map((a, i) => {
      // dos columnas, a los costados de Calabazón
      const x = i % 2 ? W * 0.91 : W * 0.09, y = H * (0.44 + Math.floor(i / 2) * 0.09);
      const im = this.add.image(x, H + 200, fotoSquishy(this, a)).setOrigin(...ORIGEN_SQUISHY).setScale(0.24).setDepth(9);
      this.tweens.add({ targets: im, y, duration: 600, delay: 400 + i * 120, ease: 'Back.Out' });
      return im;
    });
    // barra del apretón
    this.gApreton = this.add.graphics().setDepth(20);
    this.textoDedos = this.add.text(W / 2, H * 0.36, '', estiloTexto(60)).setOrigin(0.5).setDepth(20);
    this.ultimoAyudan = 0;
  }

  dedosEncima() {
    const img = this.squishy.img;
    const cx = img.x, cy = img.y + this.squishy.centro.y * img.scaleY;
    return this.input.manager.pointers.filter((p) => p.isDown && Phaser.Math.Distance.Between(p.x, p.y, cx, cy) < 360).length;
  }

  actualizarFase3(dt) {
    const W = this.W, H = this.H;
    const dedos = this.dedosEncima();
    const velocidad = [0, 0.075, 0.19, 0.32][Math.min(dedos, 3)];
    this.apreton = Phaser.Math.Clamp(this.apreton + (dedos ? velocidad : -0.04) * dt, 0, 1);
    this.textoDedos.setText(dedos === 0 ? '' : dedos === 1 ? '¡1 dedo! ¡Poné más!' : dedos === 2 ? '¡2 dedos! ¡Más fuerte!' : '¡' + dedos + ' dedos! ¡SÚPER!');
    if (dedos >= 2 && this.time.now - (this._vib || 0) > 350) { this._vib = this.time.now; Vibrar.v(40); }
    // los amigos saltan para ayudar
    if (dedos && this.time.now - this.ultimoAyudan > 500) {
      this.ultimoAyudan = this.time.now;
      const a = Phaser.Utils.Array.GetRandom(this.amigos);
      if (!this.tweens.isTweening(a)) this.tweens.add({ targets: a, y: a.y - 60, duration: 160, yoyo: true, ease: 'Quad.Out' });
    }
    // barra
    const g = this.gApreton, x0 = W * 0.12, y = H * 0.27, w = W * 0.76, h = 50;
    g.clear();
    g.fillStyle(0x2a0f4f, 1); g.fillRoundedRect(x0 - 8, y - 8, w + 16, h + 16, 30);
    g.fillStyle(0x4a3070, 1); g.fillRoundedRect(x0, y, w, h, 24);
    if (this.apreton > 0.02) { g.fillStyle(0xff7eb6, 1); g.fillRoundedRect(x0, y, Math.max(48, w * this.apreton), h, 24); }
    if (this.apreton >= 1) this.terminarFase3();
  }

  terminarFase3() {
    this.fase = 0;
    this.gApreton.clear(); this.textoDedos.destroy();
    this.llenarCorazon();
    this.amigos.forEach((a, i) => this.tweens.add({ targets: a, y: a.y - 90, duration: 220, yoyo: true, repeat: 3, delay: i * 60 }));
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.68, escala: 1.15 });
    this.time.delayedCall(1700, () => this.globo.decir('¡Gracias, Roma! Nadie me\napretaba nunca... ¡Ahora\nsoy bueno! ¿Amigos?'));
  }

  botonesFinales() {
    const W = this.W, H = this.H;
    const b = boton(this, W / 2, H * 0.33, '¡Ver el final!', () => irAEscena(this, 'final'), { ancho: 560, alto: 150, tam: 70 });
    this.tweens.add({ targets: b, scale: 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // ---------- Bucle ----------
  actualizar(dt) {
    if (this.ganado) return;
    if (this.fase === 1) this.actualizarFase1(dt);
    else if (this.fase === 2) this.actualizarFase2(dt);
    else if (this.fase === 3) this.actualizarFase3(dt);
  }
}
