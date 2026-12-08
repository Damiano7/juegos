// =====================================================================
// MAPA: un camino de abajo hacia arriba.
// Pueblo Blandito → Bosque → Cementerio → Castillo de Calabazón →
// (Temporada 2) Pueblo Dulce → Polo Squishy → Mar Burbuja → Reino de las Nubes.
// Se desliza con el dedo. Tocar un squishy embrujado: Roma camina hasta
// ahí y empieza la búsqueda con linterna.
// =====================================================================
class EscenaMapa extends Phaser.Scene {
  constructor() { super('mapa'); }

  init(datos) { this.recien = datos && datos.recien; }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    // La primera vez que se llega a la Temporada 2: la historia de la Reina Chicle
    if (indiceDisponible() >= PRIMERO_T2 && !Guardado.datos.vioHistoria2) {
      this.time.delayedCall(10, () => this.scene.start('historia', { temporada: 2 }));
      return;
    }
    // El mapa son 8 zonas de igual alto, de abajo hacia arriba (ver ZONAS_MAPA)
    const Z = Math.round(W * 1920 / 1080);
    const ALTO = ZONAS_MAPA.length * Z;
    this.Z = Z; this.ALTO = ALTO;
    this.cameras.main.setBounds(0, 0, W, ALTO);

    this.dibujarFondo(W, ALTO);

    // ----- Paradas del camino (de abajo hacia arriba, en zigzag) -----
    const xs = [0.3, 0.7, 0.32, 0.7, 0.3, 0.7, 0.32, 0.68, 0.5,
      0.3, 0.7, 0.3, 0.7, 0.32,  0.7, 0.3, 0.7, 0.3, 0.68,  0.32, 0.7, 0.3, 0.7, 0.32,  0.7, 0.3, 0.7, 0.32, 0.5];
    const ys = [0.3, 0.58, 0.86, 1.3, 1.7, 2.3, 2.7, 3.25, 3.62,   // en "zonas" desde abajo
      4.15, 4.33, 4.51, 4.69, 4.87,  5.15, 5.33, 5.51, 5.69, 5.87,  6.15, 6.33, 6.51, 6.69, 6.87,  7.17, 7.34, 7.51, 7.68, 7.87];
    this.paradas = NIVELES.map((n, i) => ({
      nivel: n, i, x: W * xs[i], y: ALTO - ys[i] * Z,
    }));
    this.dibujarCamino();
    this.disponible = indiceDisponible();
    this.paradas.forEach((p) => this.dibujarParada(p));

    // ----- Roma en el camino -----
    const donde = this.recien ? NIVELES.findIndex((n) => n.id === this.recien) : Math.min(this.disponible, NIVELES.length - 1);
    this.posRoma = Math.max(0, donde);
    const pr = this.paradas[this.posRoma];
    Musica.tocar(pr.nivel.zona);
    this.roma = new Roma(this, pr.x - 130, pr.y + 40, 0.34);
    this.roma.spr.setDepth(20);
    this.cameras.main.scrollY = Phaser.Math.Clamp(pr.y - H * 0.6, 0, ALTO - H);

    // ----- Botones fijos (no se mueven con el mapa) -----
    iconoCasa(this, 90, 90, () => irAEscena(this, 'titulo')).setScrollFactor(0).setDepth(100);
    iconoSonido(this, W - 90, 90).setScrollFactor(0).setDepth(100);
    const est = boton(this, W / 2, H - 110, 'Mi estante', () => irAEscena(this, 'estante'), { ancho: 470, alto: 130, tam: 60, color: 0xc9a7ff, borde: 0x5a2d91 });
    est.setScrollFactor(0).setDepth(100);
    this.globo = new Globo(this, W / 2, 260, 760, true);
    this.globo.cont.setScrollFactor(0).setDepth(100);

    this.activarArrastre();

    if (this.recien) this.festejarRescate();
    else if (this.disponible === 0) this.time.delayedCall(500, () => this.globo.decir('¡Tocá al squishy\nembrujado para buscarlo!', 3500));
    entrarConFundido(this);
  }

  // ---------- Dibujo ----------
  carteles() {
    const W = this.W, Z = this.Z, A = this.ALTO;
    this.cartel(W * 0.74, A - Z * 0.38, 'Pueblo Blandito');
    this.cartel(W * 0.74, A - Z * 1.08, 'Bosque Oscuro');
    this.cartel(W * 0.74, A - Z * 2.0, 'Cementerio');
    this.cartel(W * 0.28, A - Z * 2.98, 'Castillo de Calabazón');
  }

  carteles2() {
    const W = this.W, Z = this.Z, A = this.ALTO;
    ['Pueblo Dulce', 'Polo Squishy', 'Mar Burbuja', 'Reino de las Nubes'].forEach((t, k) => this.cartel(W * 0.5, A - Z * (4.04 + k), t));
  }

  // Zonas de la Temporada 2: la imagen de Gemini si está; si no, un dibujo simple
  dibujarZonas2() {
    const W = this.W, Z = this.Z, A = this.ALTO;
    const estilos = {
      dulce: { arriba: 0x5a2a6e, abajo: 0x2d1450 },
      polo: { arriba: 0x1d3f74, abajo: 0x24215a },
      mar: { arriba: 0x0d4a6e, abajo: 0x13305e },
      nubes: { arriba: 0x8a6fd0, abajo: 0x3d2a7a },
    };
    ZONAS_MAPA.forEach((z, i) => {
      if (i < 4) return;
      const y0 = A - Z * (i + 1);
      if (ponerFondo(this, 'mapa_' + z, { y: y0, alto: Z })) return;
      const e = estilos[z], g = this.add.graphics();
      g.fillGradientStyle(e.arriba, e.arriba, e.abajo, e.abajo, 1); g.fillRect(0, y0, W, Z);
      const rnd = new Phaser.Math.RandomDataGenerator([z]);
      for (let k = 0; k < 10; k++) {
        const x = (k % 2 ? rnd.realInRange(0.04, 0.14) : rnd.realInRange(0.86, 0.96)) * W, y = y0 + Z * (0.08 + k * 0.088);
        if (z === 'dulce') {          // chupetines
          g.fillStyle(0xf3e7cf, 1); g.fillRect(x - 6, y, 12, 110);
          g.fillStyle([0xff7eb6, 0x7fd3ee, 0xffe14d][k % 3], 1); g.fillCircle(x, y, 46);
          g.lineStyle(6, 0xffffff, 0.8); g.beginPath(); g.arc(x, y, 26, 0, 4.5); g.strokePath();
        } else if (z === 'polo') {    // montañitas de hielo
          g.fillStyle(0xd8f0ff, 1); g.fillTriangle(x - 80, y + 90, x + 80, y + 90, x, y - 60);
          g.fillStyle(0x9fd0f0, 1); g.fillTriangle(x, y - 60, x + 80, y + 90, x + 20, y + 90);
        } else if (z === 'mar') {     // burbujas y algas
          g.fillStyle(0x2f9a6a, 1); g.fillEllipse(x, y + 40, 30, 150);
          g.lineStyle(5, 0xbfefff, 0.7); g.strokeCircle(x + 50, y - 40, 22); g.strokeCircle(x + 30, y - 100, 12);
        } else {                      // nubes
          g.fillStyle(0xffffff, 0.85); g.fillCircle(x - 40, y, 45); g.fillCircle(x + 10, y - 20, 60); g.fillCircle(x + 60, y, 42);
        }
      }
    });
    // empalme con el castillo: una franja que se funde
    const g = this.add.graphics(), yE = A - Z * 4;
    g.fillGradientStyle(0x24104a, 0x24104a, 0x24104a, 0x24104a, 0, 0, 1, 1); g.fillRect(0, yE - 140, W, 140);
    g.fillGradientStyle(0x24104a, 0x24104a, 0x24104a, 0x24104a, 1, 1, 0, 0); g.fillRect(0, yE, W, 140);
    this.carteles2();
  }

  dibujarFondo(W, ALTO) {
    const H = this.Z;  // en el fondo dibujado, las medidas van por zona
    // Si están las 4 imágenes de zonas, se apilan de abajo hacia arriba (cada una 1080 x 1920)
    const zonas = ['mapa_pueblo', 'mapa_bosque', 'mapa_cementerio', 'mapa_castillo'];
    if (zonas.every((z) => this.textures.exists('fondo_' + z))) {
      const altoZona = W * 1920 / 1080;
      zonas.forEach((z, i) => ponerFondo(this, z, { y: ALTO - altoZona * (i + 1), alto: altoZona }));
      this.carteles();
      this.dibujarZonas2();
      return;
    }
    this.add.image(0, 0, 'cielo').setOrigin(0).setDisplaySize(W, ALTO);
    const rnd = new Phaser.Math.RandomDataGenerator(['mapa']);
    for (let i = 0; i < 90; i++) {
      const s = this.add.image(rnd.between(0, W), rnd.between(0, ALTO), 'chispa').setScale(rnd.realInRange(0.1, 0.3)).setAlpha(rnd.realInRange(0.3, 0.8));
      this.tweens.add({ targets: s, alpha: 0.1, duration: rnd.between(800, 2000), yoyo: true, repeat: -1, delay: rnd.between(0, 1500) });
    }
    const g = this.add.graphics();
    // Pueblo (abajo): casitas con ventanas prendidas
    const yP = ALTO - H * 0.05;
    g.fillStyle(0x2b1152, 1); g.fillRect(0, ALTO - H, W, H);
    g.fillStyle(0x3a1a6b, 1);
    for (let k = 0; k < 6; k++) {
      const y = ALTO - H * (0.12 + k * 0.22);
      if (k > 3) continue;
      this.casita(g, k % 2 ? W * 0.88 : W * 0.1, y, 1);
    }
    // Bosque: arbolitos
    const yB = ALTO - H * 1.05;
    for (let k = 0; k < 9; k++) {
      const x = (k % 2 ? 0.08 : 0.92) * W + rnd.between(-30, 30), y = yB - k * H * 0.095;
      g.fillStyle(0x1e4a3a, 1); g.fillTriangle(x - 70, y, x + 70, y, x, y - 190);
      g.fillStyle(0x163a2d, 1); g.fillTriangle(x - 55, y - 80, x + 55, y - 80, x, y - 230);
      g.fillStyle(0x3b2414, 1); g.fillRect(x - 12, y, 24, 40);
    }
    // Cementerio: tumbas
    const yC = ALTO - H * 2.05;
    for (let k = 0; k < 8; k++) {
      const x = (k % 2 ? 0.1 : 0.9) * W + rnd.between(-25, 25), y = yC - k * H * 0.1;
      g.fillStyle(0x6b6488, 1); g.fillRoundedRect(x - 40, y - 90, 80, 100, { tl: 40, tr: 40, bl: 4, br: 4 });
      g.fillStyle(0x4a4466, 1); g.fillRect(x - 6, y - 70, 12, 46); g.fillRect(x - 20, y - 58, 40, 12);
    }
    // Castillo de Calabazón (arriba)
    const cx = W / 2, cy = ALTO - H * 3.62 - 150;   // (en este dibujo de repuesto, ALTO incluye las zonas de arriba)
    g.fillStyle(0x1a0b3a, 1);
    g.fillRect(cx - 260, cy - 120, 520, 260);
    for (const dx of [-260, 180]) { g.fillRect(cx + dx, cy - 300, 80, 440); g.fillTriangle(cx + dx - 20, cy - 300, cx + dx + 100, cy - 300, cx + dx + 40, cy - 420); }
    g.fillRect(cx - 60, cy - 380, 120, 300); g.fillTriangle(cx - 80, cy - 380, cx + 80, cy - 380, cx, cy - 520);
    g.fillStyle(0xffb03a, 0.9);
    for (const [dx, dy] of [[-200, -40], [140, -40], [-20, -260], [-230, -230], [210, -230]]) g.fillRect(cx + dx, cy + dy, 36, 50);
    g.fillStyle(0x8b3fd0, 1); g.fillTriangle(cx, cy - 520, cx + 70, cy - 500, cx, cy - 480);
    this.carteles();
    this.dibujarZonas2();
  }

  casita(g, x, y, s) {
    g.fillStyle(0x3a1a6b, 1); g.fillRect(x - 90 * s, y - 120 * s, 180 * s, 120 * s);
    g.fillStyle(0x24104a, 1); g.fillTriangle(x - 110 * s, y - 120 * s, x + 110 * s, y - 120 * s, x, y - 210 * s);
    g.fillStyle(0xffd35a, 0.9); g.fillRect(x - 60 * s, y - 95 * s, 40 * s, 40 * s); g.fillRect(x + 20 * s, y - 95 * s, 40 * s, 40 * s);
    g.fillStyle(0x1a0b3a, 1); g.fillRect(x - 18 * s, y - 60 * s, 36 * s, 60 * s);
  }

  cartel(x, y, texto) {
    const t = this.add.text(x, y, texto, estiloTexto(50, '#ffe9a8', '#3b1d0a')).setOrigin(0.5);
    const g = this.add.graphics();
    g.fillStyle(0x7a4a2b, 1); g.fillRoundedRect(x - t.width / 2 - 30, y - 45, t.width + 60, 90, 20);
    g.lineStyle(6, 0x3b1d0a, 1); g.strokeRoundedRect(x - t.width / 2 - 30, y - 45, t.width + 60, 90, 20);
    t.setDepth(1); g.setDepth(0.9);
  }

  dibujarCamino() {
    const pts = this.paradas.map((p) => new Phaser.Math.Vector2(p.x, p.y));
    pts.unshift(new Phaser.Math.Vector2(this.W * 0.5, this.ALTO));
    this.curva = new Phaser.Curves.Spline(pts);
    const g = this.add.graphics().setDepth(2);
    for (const p of this.curva.getSpacedPoints(Math.round(this.ALTO / 55))) {
      g.fillStyle(0xffe9a8, 0.55); g.fillCircle(p.x, p.y, 11);
    }
  }

  dibujarParada(p) {
    const n = p.nivel;
    const rescatado = Guardado.estaRescatado(n.id);
    const desbloqueado = p.i <= this.disponible;
    const cont = this.add.container(p.x, p.y).setDepth(5);
    const g = this.add.graphics();
    g.fillStyle(0x1a0b3a, 0.6); g.fillEllipse(0, 18, 340, 100);
    g.fillStyle(rescatado ? 0xffe14d : desbloqueado ? 0xff7eb6 : 0x5a4a80, 1); g.fillEllipse(0, 0, 320, 90);
    g.fillStyle(0xffffff, 0.3); g.fillEllipse(-30, -10, 150, 26);
    cont.add(g);

    let apariencia = 'misterio';
    if (n.listo && desbloqueado) apariencia = rescatado ? n.buena : n.mala;
    const img = this.add.image(0, 10, fotoSquishy(this, apariencia)).setOrigin(...ORIGEN_SQUISHY).setScale(n.jefe ? 0.62 : 0.5);
    if (!desbloqueado) img.setAlpha(0.55);
    cont.add(img);
    if (desbloqueado && !rescatado && n.listo) {
      this.tweens.add({ targets: img, y: -10, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 350, yoyo: true, repeat: -1 });
    }
    const nombre = this.add.text(0, 66, n.listo || desbloqueado ? n.nombre : '¿?', estiloTexto(44)).setOrigin(0.5, 0);
    cont.add(nombre);
    if (rescatado) {
      const est = Guardado.datos.estrellas[n.id] || 0;
      for (let k = 0; k < 3; k++) cont.add(this.add.image((k - 1) * 60, 150, 'chispa').setScale(0.75).setTint(k < est ? 0xffe14d : 0x4a3070));
    }
    p.cont = cont; p.img = img;
  }

  // ---------- Toques ----------
  activarArrastre() {
    let inicio = null, scroll0 = 0, movido = 0;
    this.input.on('pointerdown', (ptr) => { inicio = { x: ptr.x, y: ptr.y, t: ptr.downTime }; scroll0 = this.cameras.main.scrollY; movido = 0; });
    this.input.on('pointermove', (ptr) => {
      if (!inicio || !ptr.isDown) return;
      movido = Math.max(movido, Math.abs(ptr.y - inicio.y));
      if (movido > 18) this.cameras.main.scrollY = Phaser.Math.Clamp(scroll0 - (ptr.y - inicio.y), 0, this.ALTO - this.H);
    });
    this.input.on('pointerup', (ptr) => {
      // los botones de arriba y abajo no cuentan como tocar el mapa
      if (inicio && movido <= 18 && ptr.y > 190 && ptr.y < this.H - 200) this.tocar(ptr.x, ptr.y + this.cameras.main.scrollY);
      inicio = null;
    });
  }

  tocar(x, y) {
    if (this.caminando || this._saliendo) return;
    const p = this.paradas.find((q) => Math.abs(q.x - x) < 160 && y > q.y - 230 && y < q.y + 120);
    if (!p) return;
    Sonido.despertar();
    const n = p.nivel;
    this.tweens.add({ targets: p.cont, scale: 1.12, duration: 90, yoyo: true });
    if (p.i > this.disponible) { Sonido.buu(); this.globo.decir('Primero rescatá\na los de antes', 1800); return; }
    if (!n.listo) { Sonido.boton(); this.globo.decir('¡Próximamente!\nTodavía lo estoy haciendo', 2200); return; }
    Sonido.boton(); Vibrar.toque();
    this.caminarA(p, () => {
      if (Guardado.estaRescatado(n.id) || n.jefe) irAEscena(this, n.escena);   // ya rescatado (o el jefe): directo al juego
      else irAEscena(this, 'busqueda', { nivelId: n.id });
    });
  }

  caminarA(p, luego) {
    this.caminando = true;
    const desde = this.paradas[this.posRoma];
    const destX = p.x - 130, destY = p.y + 40;
    const dist = Phaser.Math.Distance.Between(this.roma.spr.x, this.roma.spr.y, destX, destY);
    let paso = 0;
    const anim = this.time.addEvent({ delay: 150, loop: true, callback: () => this.roma.ponerPose(++paso % 2 ? 'paso1' : 'paso2') });
    this.roma.ocupada = true;
    this.roma.spr.setFlipX(destX < this.roma.spr.x);
    this.moverCamara(p.y, Math.min(1400, 300 + dist * 0.9));
    this.tweens.add({
      targets: this.roma.spr, x: destX, y: destY, duration: Math.min(1400, 300 + dist * 0.9), ease: 'Sine.InOut',
      onComplete: () => { Musica.tocar(p.nivel.zona); anim.remove(); this.roma.spr.setFlipX(false); this.roma.ocupada = false; this.roma.ponerPose('quieta'); this.posRoma = p.i; this.caminando = false; if (luego) luego(); },
    });
    if (desde === p) { /* ya estaba ahí */ }
  }

  // Mueve la cámara (con un tween propio: los efectos de cámara de Phaser se traban)
  moverCamara(y, ms) {
    const destino = Phaser.Math.Clamp(y - this.H * 0.6, 0, this.ALTO - this.H);
    this.tweens.add({ targets: this.cameras.main, scrollY: destino, duration: ms, ease: 'Sine.InOut' });
  }

  // Al volver de un rescate nuevo: brillitos y se abre la parada siguiente
  festejarRescate() {
    const p = this.paradas[this.posRoma];
    this.time.delayedCall(450, () => {
      brillitos(this, p.x, p.y - 80, 30);
      Sonido.festejo();
      this.roma.festejar(2);
      const sig = this.paradas[this.posRoma + 1];
      if (sig) {
        this.time.delayedCall(900, () => {
          this.moverCamara(sig.y, 900);
          this.time.delayedCall(900, () => {
            brillitos(this, sig.x, sig.y - 60, 25, [0xff7eb6, 0xffffff, 0xc9a7ff]);
            this.tweens.add({ targets: sig.cont, scale: { from: 1.3, to: 1 }, duration: 500, ease: 'Back.Out' });
            this.globo.decir(sig.nivel.listo ? '¡Se abrió un camino nuevo!' : '¡Muy bien! El próximo\nsquishy llega pronto', 2600);
          });
        });
      }
    });
  }
}
