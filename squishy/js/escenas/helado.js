// =====================================================================
// NIVEL 16 · HELADO · "Apilar bochas"
// El Helado pegajoso va y viene arriba con una bocha de helado. Tocá la
// pantalla para que la suelte: tiene que caer arriba de la torre que está
// en el cucurucho. Si cae muy al costado, se cae al piso.
// Cada 3 bochas bien puestas se llena un corazón y la torre baja para
// seguir apilando. Después el cucurucho también se mueve de lado a lado.
// =====================================================================
// vel: qué tan rápido va y viene el Helado · cono: cuánto se mueve el cucurucho (px)
const RONDAS_HELADO = [
  { vel: 0.9, cono: 0 },
  { vel: 1.1, cono: 0 },
  { vel: 1.2, cono: 70 },
  { vel: 1.35, cono: 110 },
  { vel: 1.5, cono: 150 },
];
const BOCHAS_POR_CORAZON = 3;
const ALTO_BOCHA = 78;
const COLORES_BOCHA = [[0xff9fd0, 0xd8659e], [0x9be5c8, 0x4fae8a], [0xfff1b8, 0xd8b860], [0x9a6440, 0x5e3a20], [0x9fd8f5, 0x4f98c0]];

class EscenaHelado extends EscenaNivel {
  constructor() { super('helado'); }

  create() {
    this.montar({ nivelId: 'helado', numero: 16 });
    const W = this.W, H = this.H;
    this.ronda = 0; this.puestas = 0; this.fase = 0; this.faseCono = 0;
    this.globo.cont.setPosition(W * 0.56, H * 0.3);
    this.crearTexturas();

    // el Helado pegajoso arriba, con la bocha lista para soltar
    this.arribaY = H * 0.43;
    this.squishy = new Squishy(this, W / 2, this.arribaY, 'helado_chicle', 0.36);
    this.squishy.habilitado = false;
    this.squishy.img.setDepth(20);
    this.nuevaBocha();

    // la torre: el cucurucho y las bochas (todo junto en un contenedor que baja)
    this.baseY = H * 0.8;
    this.torre = this.add.container(W / 2, 0).setDepth(10);
    this.torre.add(this.add.image(0, this.baseY, 'cucurucho').setOrigin(0.5, 0.15));
    this.pila = [];               // bochas puestas: { img, dx }
    this.topeX = 0;               // dónde está la bocha de arriba (relativo al cucurucho)
    this.topeY = this.baseY - 18; // altura de apoyo (en coordenadas de la torre)
    this.cayendo = null;

    this.input.on('pointerdown', () => { Sonido.despertar(); this.soltar(); });
    const alActualizar = (_t, dt) => this.actualizar(Math.min(dt, 50) / 1000);
    this.events.on('update', alActualizar);
    this.events.once('shutdown', () => this.events.off('update', alActualizar));
    this.time.delayedCall(400, () => this.globo.decir('¡Tocá para soltar la bocha\nen el cucurucho!\nArmá una torre bien alta', 3000));
  }

  estrellas() { return this.fallos <= 2 ? 3 : this.fallos <= 5 ? 2 : 1; }

  crearTexturas() {
    COLORES_BOCHA.forEach(([c, o], i) => {
      if (this.textures.exists('bocha_' + i)) return;
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(o, 1); g.fillEllipse(100, 62, 196, 104);
      g.fillStyle(c, 1); g.fillEllipse(100, 56, 184, 96);
      for (const [x, l] of [[30, 26], [62, 40], [100, 22], [134, 46], [168, 28]]) { g.fillCircle(x, 82 + l * 0.4, 15); g.fillRect(x - 15, 70, 30, l * 0.4 + 12); }
      g.fillStyle(0xffffff, 0.45); g.fillEllipse(64, 36, 60, 22);
      g.generateTexture('bocha_' + i, 200, 130); g.destroy();
    });
    if (!this.textures.exists('cucurucho')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xb9773a, 1); g.fillTriangle(10, 20, 190, 20, 100, 250);
      g.fillStyle(0xe8b060, 1); g.fillTriangle(22, 26, 178, 26, 100, 236);
      g.lineStyle(5, 0xb9773a, 0.8);
      for (let k = 0; k < 6; k++) { g.lineBetween(30 + k * 30, 26, 100 + k * 10, 236 - k * 30); g.lineBetween(170 - k * 30, 26, 100 - k * 10, 236 - k * 30); }
      g.fillStyle(0xd8955a, 1); g.fillRoundedRect(0, 0, 200, 34, 14);
      g.generateTexture('cucurucho', 200, 260); g.destroy();
    }
  }

  nuevaBocha() {
    this.color = Phaser.Math.Between(0, COLORES_BOCHA.length - 1);
    if (this.enMano) this.enMano.destroy();
    this.enMano = this.add.image(this.squishy.img.x, this.arribaY + 70, 'bocha_' + this.color).setDepth(19).setScale(0);
    this.tweens.add({ targets: this.enMano, scale: 1, duration: 200, ease: 'Back.Out' });
  }

  soltar() {
    if (this.ganado || this.cayendo || this.pausa || !this.enMano || this.enMano.scale < 0.9) return;
    this.globo.ocultar();
    this.cayendo = { img: this.enMano, vy: 0 };
    this.enMano = null;
    Sonido.tono({ tipo: 'sine', de: 700, a: 400, dur: 0.15, vol: 0.12 });
    this.squishy.sacudir(0.4);
  }

  actualizar(dt) {
    if (this.ganado) return;
    const W = this.W, r = RONDAS_HELADO[this.ronda];
    // el Helado va y viene
    this.fase += dt * r.vel * dif().vel;
    const x = W / 2 + Math.sin(this.fase * 1.6) * W * 0.33;
    this.squishy.img.x = x;
    if (this.enMano) this.enMano.x = x;
    // el cucurucho se mueve de lado a lado
    this.faseCono += dt * 0.9 * dif().vel;
    this.torre.x = W / 2 + Math.sin(this.faseCono) * r.cono;
    this.torre.angle = Phaser.Math.Clamp(this.topeX * 0.04, -6, 6);
    // la bocha que cae
    const c = this.cayendo;
    if (c && !c.cae) {
      c.vy += 2600 * dt;
      c.img.y += c.vy * dt;
      const yApoyo = this.torre.y + this.topeY - 40;   // dónde apoyaría (en pantalla)
      if (c.img.y >= yApoyo) {
        const dx = c.img.x - (this.torre.x + this.topeX);
        if (Math.abs(dx) < 100) this.apilar(c, dx); else this.seCae(c, dx);
      }
    }
  }

  apilar(c, dx) {
    this.cayendo = null;
    // se pasa al contenedor de la torre
    const img = c.img;
    this.topeX += dx * 0.9;
    this.topeY -= ALTO_BOCHA;
    this.torre.add(img);
    img.setPosition(this.topeX, this.topeY + 30).setDepth(0);
    this.pila.push({ img });
    this.tweens.add({ targets: img, scaleY: 0.82, scaleX: 1.12, duration: 90, yoyo: true });
    const bien = Math.abs(dx) < 30;
    Sonido.tono({ tipo: 'triangle', de: bien ? 1050 : 800, a: bien ? 1500 : 1000, dur: 0.12, vol: 0.18 }); Vibrar.toque();
    if (bien) { this.cartelito('¡Justo!'); brillitos(this, this.torre.x + this.topeX, this.torre.y + this.topeY, 8); }
    this.puestas++;
    if (this.puestas >= BOCHAS_POR_CORAZON) { this.corazonLleno(); return; }
    this.time.delayedCall(250, () => this.nuevaBocha());
  }

  seCae(c, dx) {
    c.cae = true;
    this.fallo(Phaser.Utils.Array.GetRandom(['¡Uy, se cayó!\nApuntá a la torre', '¡Plaf! Al piso']));
    Sonido.buu(); Vibrar.v([70, 40, 70]);
    this.tweens.add({ targets: c.img, x: c.img.x + Math.sign(dx) * 250, y: this.H + 150, angle: Math.sign(dx) * 160, duration: 650, ease: 'Quad.In', onComplete: () => c.img.destroy() });
    this.time.delayedCall(500, () => { this.cayendo = null; this.nuevaBocha(); });
  }

  corazonLleno() {
    this.puestas = 0;
    this.pausa = true;
    const completo = this.llenarCorazon();
    this.squishy.sacudir(1);
    if (completo) { this.time.delayedCall(400, () => this.transformar()); return; }
    this.ronda = Math.min(this.ronda + 1, RONDAS_HELADO.length - 1);
    this.globo.decir(['¡Qué torre!', '¡Ojo! Ahora se mueve\nel cucurucho', '¡Más alta!', '¡La última!'][Math.min(this.aciertos - 1, 3)], 1600);
    // la torre baja para que haya lugar arriba
    this.tweens.add({
      targets: this.torre, y: this.torre.y + ALTO_BOCHA * BOCHAS_POR_CORAZON, duration: 600, ease: 'Sine.InOut',
      onComplete: () => { this.pausa = false; this.nuevaBocha(); },
    });
  }

  cartelito(texto) {
    const t = this.add.text(this.torre.x + this.topeX, this.torre.y + this.topeY - 60, texto, estiloTexto(48, COLORES.amarillo)).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: t, y: t.y - 80, alpha: 0, duration: 700, onComplete: () => t.destroy() });
  }

  transformar() {
    if (this.enMano) this.enMano.destroy();
    this.tweens.add({ targets: this.torre, alpha: 0, duration: 400 });
    this.globo.cont.setPosition(this.W * 0.56, this.H * 0.8);
    this.ganar(this.squishy, { x: this.W / 2, y: this.H * 0.66, escala: 0.85 });
  }
}
