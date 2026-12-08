// =====================================================================
// ESTANTE: el cuarto de Roma. Los squishies rescatados aparecen en el
// estante y se pueden apretar todo lo que quieras.
// (Se muestran como fotos fijas; al tocar uno se vuelve "vivo" mientras
// lo apretás, así no se gasta batería.)
// =====================================================================
// Páginas del estante: la Temporada 1, y dos páginas más para la Temporada 2
const PAGINAS_ESTANTE = [[0, 9], [9, 19], [19, 29]];

class EscenaEstante extends Phaser.Scene {
  constructor() { super('estante'); }

  init(datos) { this.pagina = (datos && datos.pagina) || 0; }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.vivo = null;
    Musica.tocar('titulo');

    // ----- El cuarto (imagen dibujada si está; si no, por código) -----
    const hayImagen = ponerFondo(this, 'estante');   // primero la imagen, así lo demás queda encima
    const g = this.add.graphics();
    if (!hayImagen) {
      g.fillStyle(0x8a5fb8, 1); g.fillRect(0, 0, W, H);
      g.fillStyle(0x9a6fc8, 1); for (let x = 0; x < W; x += 120) g.fillRect(x, 0, 60, H * 0.8);   // empapelado a rayas
      g.fillStyle(0x7a4a2b, 1); g.fillRect(0, H * 0.8, W, H * 0.2);                                 // piso de madera
      g.fillStyle(0x6a3f24, 1); for (let x = 0; x < W; x += 180) g.fillRect(x, H * 0.8, 6, H * 0.2);
      // ventana con la luna
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(W * 0.62, H * 0.04, 300, 240, 20);
      g.fillStyle(0x1a0b3a, 1); g.fillRect(W * 0.62 + 16, H * 0.04 + 16, 268, 208);
      g.fillStyle(0xfff4c9, 1); g.fillCircle(W * 0.62 + 200, H * 0.04 + 80, 40);
      g.fillStyle(0xffffff, 1); g.fillRect(W * 0.62 + 144, H * 0.04 + 16, 12, 208); g.fillRect(W * 0.62 + 16, H * 0.04 + 114, 268, 12);
    }

    this.add.text(W * 0.32, H * 0.085, 'El estante\nde Roma', estiloTexto(76, COLORES.amarillo, '#5a1f00', { lineSpacing: -10 })).setOrigin(0.5);

    // ----- Estantes: 3 filas de 3 (o de 4 en las páginas de la Temporada 2) -----
    const [desde, hasta] = PAGINAS_ESTANTE[this.pagina];
    const lista = NIVELES.slice(desde, hasta);
    const porFila = lista.length > 9 ? 4 : 3;
    const filas = [H * 0.36, H * 0.53, H * 0.7];
    const cols = porFila === 4 ? [W * 0.14, W * 0.38, W * 0.62, W * 0.86] : [W * 0.2, W * 0.5, W * 0.8];
    for (const y of filas) {
      g.fillStyle(0x5a3520, 1); g.fillRect(W * 0.04, y + 6, W * 0.92, 34);
      g.fillStyle(0x8a5a3b, 1); g.fillRect(W * 0.04, y, W * 0.92, 22);
    }
    this.lugares = lista.map((n, i) => {
      const x = cols[i % porFila], y = filas[Math.floor(i / porFila)];
      const rescatado = Guardado.estaRescatado(n.id) && !!n.buena;
      const escala = (n.jefe ? 0.6 : 0.55) * (porFila === 4 ? 0.8 : 1);
      const img = this.add.image(x, y + 4, fotoSquishy(this, rescatado ? n.buena : 'misterio')).setOrigin(...ORIGEN_SQUISHY).setScale(escala);
      if (!rescatado) img.setAlpha(0.35);
      const nombre = this.add.text(x, y + 50, rescatado ? n.nombre : '¿?', estiloTexto(porFila === 4 ? 30 : 34, '#ffffff', COLORES.tinta, { wordWrap: { width: porFila === 4 ? 240 : 300 }, align: 'center' })).setOrigin(0.5, 0);
      return { n, x, y: y + 4, escala, img, rescatado, nombre };
    });

    // ----- Roma -----
    this.roma = new Roma(this, W * 0.16, H * 0.99, 0.55);
    this.globo = new Globo(this, W * 0.58, H * 0.83, 700, true);
    const cuantos = Guardado.datos.rescatados.length;
    this.time.delayedCall(450, () => this.globo.decir(cuantos ? '¡Apretalos todo\nlo que quieras!' : 'Todavía no rescataste\na ningún squishy', 2800));

    iconoCasa(this, 90, 90, () => irAEscena(this, 'mapa'));
    // flechas para cambiar de página
    const pag = this.pagina, total = PAGINAS_ESTANTE.length;
    this.add.text(W * 0.775, H * 0.2, (pag + 1) + ' / ' + total, estiloTexto(40)).setOrigin(0.5);
    if (pag > 0) boton(this, W * 0.66, H * 0.2, '◀', () => irAEscena(this, 'estante', { pagina: pag - 1 }), { ancho: 130, alto: 110, tam: 54, color: 0x9be7ff, borde: 0x2d6f9c });
    if (pag < total - 1) boton(this, W * 0.89, H * 0.2, '▶', () => irAEscena(this, 'estante', { pagina: pag + 1 }), { ancho: 130, alto: 110, tam: 54, color: 0x9be7ff, borde: 0x2d6f9c });
    iconoSonido(this, 90, 240);

    this.input.on('pointerdown', (p) => this.tocar(p));

    // De vez en cuando alguno salta solito o mira a los demás
    this.time.addEvent({ delay: 1800, loop: true, callback: () => this.saltitoAlAzar() });
    entrarConFundido(this);
  }

  // ---------- Toques ----------
  tocar(p) {
    Sonido.despertar();
    const l = this.lugares.find((q) => Math.abs(p.x - q.x) < 160 && p.y < q.y + 30 && p.y > q.y - 260);
    if (!l) return;
    if (!l.rescatado) {
      Sonido.buu();
      this.globo.decir('Este todavía está\nembrujado. ¡Rescatalo!', 1800);
      this.tweens.add({ targets: l.img, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => l.img.setAngle(0) });
      return;
    }
    // Si ya está vivo, él mismo se encarga del apretón
    if (this.vivo && this.vivo.l === l) {
      if (this._volver) this._volver.remove();
      if (!this.vivo.s.mientrasApreto && !this.vivo.animando) this.vivo.s.empezar(p);
      return;
    }
    // Se vuelve "vivo" para apretarlo
    this.terminarVivo(true);
    const s = new Squishy(this, l.x, l.y, l.n.buena, l.escala);
    s.alApretar = () => { Sonido.apretar(); Vibrar.apretar(); };
    s.alSoltar = (fuerza) => {
      Vibrar.soltar();
      if (fuerza < 0.35) this.reaccionar(l);   // toquecito: hace algo
      else { Sonido.soltar(); this.decirle(l, Phaser.Utils.Array.GetRandom(['¡Qué rico apretón!', '¡Ahhh, me encanta!', '¡Más, más!'])); brillitos(this, l.x, l.y - 120, 8, [0xff7eb6, 0xffffff]); }
      this.programarVuelta();
    };
    l.img.setVisible(false);
    this.vivo = { s, l, animando: false };
    s.empezar(p);
  }

  programarVuelta() {
    if (this._volver) this._volver.remove();
    this._volver = this.time.delayedCall(2600, () => this.terminarVivo());
  }

  terminarVivo(forzar = false) {
    if (!this.vivo) return;
    if ((this.vivo.s.mientrasApreto || this.vivo.animando) && !forzar) { this.programarVuelta(); return; }
    this.tweens.killTweensOf(this.vivo.s.img);
    this.vivo.l.img.setVisible(true);
    this.vivo.s.destruir();
    this.vivo = null;
  }

  // ---------- Reacciones (cada squishy tiene su personalidad) ----------
  reaccionar(l) {
    const v = this.vivo;
    if (!v || v.l !== l || v.animando) return;
    l.mimos = (l.mimos || 0) + 1;
    if (l.mimos % 5 === 0) { this.fiesta(l); return; }
    const per = PERSONALIDADES[l.n.id] || PERSONALIDADES.otro;
    const img = v.s.img, e = l.escala;
    v.animando = true;
    const fin = () => { img.setScale(e).setAngle(0).setY(l.y); v.animando = false; };
    Sonido.tono({ tipo: 'triangle', de: per.tono, a: per.tono * 1.5, dur: 0.15, vol: 0.18 });
    this.decirle(l, Phaser.Utils.Array.GetRandom(per.frases));
    if (per.anim === 'rebotes') {
      v.s.sacudir(0.7);
      this.tweens.add({ targets: img, y: l.y - 90, duration: 170, yoyo: true, repeat: 2, ease: 'Quad.Out', onRepeat: () => Sonido.plop(), onComplete: fin });
    } else if (per.anim === 'estirar') {
      this.tweens.add({ targets: img, scaleY: e * 1.35, scaleX: e * 0.82, duration: 380, yoyo: true, hold: 350, ease: 'Sine.InOut', onComplete: () => { v.s.sacudir(0.8); fin(); } });
    } else if (per.anim === 'derretir') {
      this.tweens.add({ targets: img, scaleY: e * 0.55, scaleX: e * 1.4, duration: 450, yoyo: true, hold: 500, ease: 'Sine.InOut', onComplete: () => { v.s.sacudir(1); fin(); } });
    } else {
      this.tweens.add({ targets: img, angle: 360, duration: 600, ease: 'Back.Out', onComplete: fin });
    }
    brillitos(this, l.x, l.y - 120, 6, [0xffffff, 0xffe14d]);
  }

  // Cada 5 toques: ¡fiesta! Gira, salta alto y todos los demás saltan también
  fiesta(l) {
    const v = this.vivo, img = v.s.img;
    v.animando = true;
    Sonido.festejo(); Vibrar.transformar();
    this.decirle(l, '¡FIESTA SQUISHY!');
    this.tweens.add({ targets: img, y: l.y - 220, angle: 360, duration: 500, yoyo: true, ease: 'Quad.Out', onComplete: () => { img.setAngle(0).setY(l.y); v.s.sacudir(1.2); v.animando = false; } });
    brillitos(this, l.x, l.y - 150, 40);
    this.lugares.forEach((o, i) => {
      if (o === l || !o.rescatado) return;
      this.tweens.add({ targets: o.img, y: o.y - 70, duration: 200, yoyo: true, repeat: 2, delay: 150 + i * 60, ease: 'Quad.Out' });
    });
    this.roma.festejar(2);
  }

  saltitoAlAzar() {
    const quietos = this.lugares.filter((o) => o.rescatado && o.img.visible && !this.tweens.isTweening(o.img));
    if (!quietos.length) return;
    const o = Phaser.Utils.Array.GetRandom(quietos);
    const e = o.escala;
    this.tweens.add({ targets: o.img, scaleY: e * 0.85, scaleX: e * 1.1, duration: 110, yoyo: true, onComplete: () => {
      this.tweens.add({ targets: o.img, y: o.y - 40, duration: 180, yoyo: true, ease: 'Quad.Out' });
    } });
  }

  // Globito chiquito arriba del squishy
  decirle(l, texto) {
    if (this.globito) this.globito.destroy();
    const t = this.add.text(0, 0, texto, estiloTexto(40, COLORES.tinta, '#ffffff', { strokeThickness: 0, shadow: {} })).setOrigin(0.5);
    const w = t.width + 50, h = t.height + 34;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 28);
    g.fillTriangle(-16, h / 2 - 2, 16, h / 2 - 2, 0, h / 2 + 26);
    const x = Phaser.Math.Clamp(l.x, w / 2 + 20, this.W - w / 2 - 20);
    const c = this.add.container(x, l.y - 250, [g, t]).setDepth(60).setScale(0.3);
    this.globito = c;
    this.tweens.add({ targets: c, scale: 1, duration: 260, ease: 'Back.Out' });
    this.time.delayedCall(1500, () => { if (this.globito === c) this.tweens.add({ targets: c, alpha: 0, duration: 250, onComplete: () => c.destroy() }); });
  }
}

// Cómo reacciona cada squishy cuando lo tocás (frases, animación y tono de voz)
const PERSONALIDADES = {
  bao: { anim: 'estirar', tono: 520, frases: ['Zzz... ¿eh? ¡Hola!', '¡Me despertaste!', 'Soy suavecito', '*bostezo*'] },
  dumpling: { anim: 'rebotes', tono: 660, frases: ['¡Boing boing!', '¡Ya no soy momia!', '¡Cosquillas!', '¡Jiji!'] },
  manteca: { anim: 'derretir', tono: 440, frases: ['¡No me derritas!', '¿Hay tostadas?', '¡Soy re untable!', '¡Ay, qué calor!'] },
  gatito: { anim: 'rebotes', tono: 880, frases: ['¡Miau!', '¡Ya no soy vampiro!', 'Prrr... prrr', '¡Rosa, celeste y verde!'] },
  murcielago: { anim: 'girar', tono: 990, frases: ['¡Iiih, iiih!', '¡Mirá cómo vuelo!', 'Zzz... de día duermo', '¡Al revés es mejor!'] },
  gelatina: { anim: 'derretir', tono: 360, frases: ['¡Bloop!', '¡Soy de frutilla!', '¡Tiemblo de alegría!', 'Wobble wobble'] },
  arana: { anim: 'rebotes', tono: 760, frases: ['¡Te tejo un corazón!', '¡Ocho abrazos!', '¡Qué lindo moño!', '¡Hola, Roma!'] },
  caramelo: { anim: 'girar', tono: 1100, frases: ['¡Soy re dulce!', '¡No me comas!', 'Crunch, crunch', '¡Sabor frutilla!'] },
  dona: { anim: 'girar', tono: 560, frases: ['¡Tengo granitas!', '¡Bailá conmigo!', '¡Soy re esponjosa!', '¡Ya no estoy pegajosa!'] },
  cupcake: { anim: 'estirar', tono: 880, frases: ['¡Mirá mi cereza!', '¡Feliz cumple!', '¡Soy de frutilla!', '¡Decorame!'] },
  malvavisco: { anim: 'derretir', tono: 470, frases: ['¡Soy re suavecito!', '¡No me tuestes!', '¡Puf, puf!', 'Mmm, chocolate'] },
  osito: { anim: 'rebotes', tono: 680, frases: ['¡Boing de gomita!', '¡Salí del laberinto!', '¡Soy de frutilla!', '¡Abrazo de oso!'] },
  galletita: { anim: 'girar', tono: 760, frases: ['¡Ya estoy enterita!', '¡Crunch!', '¡Con chispas!', '¡Gracias, Roma!'] },
  pinguino: { anim: 'girar', tono: 720, frases: ['¡Patinemos!', '¿Tenés un pescadito?', '¡Brrr, qué lindo frío!', '¡Mirá mi gorrito!'] },
  helado: { anim: 'derretir', tono: 940, frases: ['¡Me derrito de amor!', '¡Sabor frutilla!', '¡Con cereza!', '¡Frío, frío!'] },
  foca: { anim: 'rebotes', tono: 380, frases: ['¡Arf, arf!', '¡Tirame la pelota!', '¡Aplausos!', '¡Soy re resbalosa!'] },
  nieve: { anim: 'estirar', tono: 560, frases: ['¡Guerra de nieve!', '¡No me derritas!', '¡Qué linda bufanda!', '¡Abrazo frío!'] },
  oso: { anim: 'rebotes', tono: 300, frases: ['¡Abrazo de oso!', '¡Tengo buena memoria!', 'Zzz... hibernando', '¡Brrr!'] },
  pulpo: { anim: 'estirar', tono: 400, frases: ['¡Ocho abrazos!', '¡Tengo tinta, jiji!', '¡Los caños anduvieron!', '¡Glu glu!'] },
  ballena: { anim: 'rebotes', tono: 220, frases: ['¡Fsssh!', '¡A surfear!', '¡Soy grandota y blandita!', '¡Hola, Roma!'] },
  estrellamar: { anim: 'girar', tono: 1040, frases: ['¡Brillo de mar!', '¡Cinco puntas!', '¡Dibujás re lindo!', '¡Estrellita!'] },
  ajolote: { anim: 'rebotes', tono: 660, frases: ['¡Uno, dos, tres!', '¡Mirá mis plumitas!', '¡Sé contar!', '¡Blub!'] },
  medusa: { anim: 'estirar', tono: 820, frases: ['¡Brillo en la oscuridad!', '¡Floto, floto!', '¡Gracias por la luz!', '¡Uuuh!'] },
  nube: { anim: 'estirar', tono: 620, frases: ['¡Soy re esponjosa!', '¡Plic, plic!', '¡A volar!', '¡Abrazo de nube!'] },
  unicornio: { anim: 'girar', tono: 980, frases: ['¡Magia de colores!', '¡Mirá mi cuerno!', '¡Brillo, brillo!', '¡Hola, Roma!'] },
  estrellita: { anim: 'girar', tono: 1180, frases: ['¡Pedí un deseo!', '¡Brillo para vos!', '¡Unimos los puntos!', '¡Tilín, tilín!'] },
  arcoiris: { anim: 'estirar', tono: 700, frases: ['¡Siete colores!', '¡Qué divertido!', '¡Más juegos!', '¡Después de la lluvia!'] },
  reina: { anim: 'rebotes', tono: 520, frases: ['¡Perdón por el chicle!', '¡Ahora somos amigas!', '¡Gracias, Roma!', '¡Una burbuja para vos!'] },
  calabazon: { anim: 'rebotes', tono: 330, frases: ['¡Gracias por apretarme!', '¡Ahora soy bueno!', '¡Abrazo de calabaza!', '¡Somos amigos!'] },
  otro: { anim: 'girar', tono: 600, frases: ['¡Hola, Roma!', '¡Gracias!'] },
};
