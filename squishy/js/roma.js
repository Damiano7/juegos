// =====================================================================
// ROMA: la protagonista, dibujada en SVG (estilo chibi).
// Pelo largo y lacio castaño claro con puntas más claras, raya al costado,
// ojos marrones, cachetes rosados, aritos, collar plateado con corazón,
// remera blanca con flores azules y ¡el diente de adelante que le falta!
// Para cambiar colores, tocá COLORES_ROMA.
// =====================================================================
const COLORES_ROMA = {
  piel: '#f7d4ba', pielSombra: '#e9b493', cachete: '#f4979b',
  pelo: '#7a4a2b', peloMedio: '#9a6438', peloPuntas: '#d6a266', peloLinea: '#4e2c16',
  ojos: '#4b2a17', iris: '#7a4a28',
  remera: '#fbf9f5', remeraLinea: '#d8cfc2', flor: '#5b7fd6', florCentro: '#f2c94c',
  calza: '#6d84c6', calzaLinea: '#46599a', zapa: '#ff7eb6', zapaSuela: '#ffffff',
  plata: '#cfd6e2', oro: '#f4c542',
};

const ROMA_W = 400, ROMA_H = 660;

// pose: 'quieta' | 'paso1' | 'paso2' | 'feliz' | 'sorpresa' | 'parpadeo'
function romaSVG(pose) {
  const C = COLORES_ROMA;
  const feliz = pose === 'feliz', sorpresa = pose === 'sorpresa';

  // ----- Piernas (cambian al caminar) -----
  let piernaI = { x: 160, y: 0 }, piernaD = { x: 206, y: 0 };
  if (pose === 'paso1') { piernaI = { x: 152, y: -12 }; piernaD = { x: 212, y: 0 }; }
  if (pose === 'paso2') { piernaI = { x: 160, y: 0 }; piernaD = { x: 216, y: -12 }; }
  if (feliz) { piernaI = { x: 154, y: -6 }; piernaD = { x: 212, y: -6 }; }
  const pierna = (p) => `
    <rect x="${p.x}" y="${478 + p.y}" width="36" height="${108}" rx="16" fill="${C.calza}" stroke="${C.calzaLinea}" stroke-width="5"/>
    <ellipse cx="${p.x + 18}" cy="${592 + p.y}" rx="30" ry="18" fill="${C.zapa}" stroke="#c94f86" stroke-width="5"/>
    <rect x="${p.x - 10}" y="${598 + p.y}" width="56" height="10" rx="5" fill="${C.zapaSuela}" stroke="#c94f86" stroke-width="3"/>`;

  // ----- Brazos -----
  const brazo = (lado) => {
    const sx = lado < 0 ? 146 : 254;
    let mx, my;
    if (feliz) { mx = sx + lado * 100; my = 286; }          // brazos arriba, festejando
    else if (sorpresa) { mx = sx + lado * 58; my = 380; }  // abiertos
    else { mx = sx + lado * 22; my = 460; }                // al costado
    return `
      <path d="M${sx} 370 Q${sx + lado * 30} ${(370 + my) / 2} ${mx} ${my}" stroke="${C.pielSombra}" stroke-width="34" stroke-linecap="round" fill="none"/>
      <path d="M${sx} 370 Q${sx + lado * 30} ${(370 + my) / 2} ${mx} ${my}" stroke="${C.piel}" stroke-width="25" stroke-linecap="round" fill="none"/>
      <circle cx="${mx}" cy="${my}" r="19" fill="${C.piel}" stroke="${C.pielSombra}" stroke-width="5"/>
      <ellipse cx="${sx + lado * 4}" cy="376" rx="30" ry="27" fill="${C.remera}" stroke="${C.remeraLinea}" stroke-width="5"/>`;
  };

  // ----- Flores de la remera -----
  const flor = (x, y, r) => {
    let p = '';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      p += `<ellipse cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r}" rx="${r * 0.75}" ry="${r * 0.5}" transform="rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r} ${y + Math.sin(a) * r})" fill="${C.flor}"/>`;
    }
    return p + `<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${C.florCentro}"/>`;
  };

  // ----- Ojos -----
  let ojos;
  if (feliz) {
    ojos = [150, 250].map((x) => `<path d="M${x - 24} 262 Q${x} 230 ${x + 24} 262" stroke="${C.ojos}" stroke-width="9" stroke-linecap="round" fill="none"/>`).join('');
  } else if (pose === 'parpadeo') {
    ojos = [150, 250].map((x) => `<path d="M${x - 22} 254 Q${x} 266 ${x + 22} 254" stroke="${C.ojos}" stroke-width="8" stroke-linecap="round" fill="none"/>`).join('');
  } else {
    const ry = sorpresa ? 31 : 27, rx = sorpresa ? 24 : 22;
    ojos = [150, 250].map((x) => `
      <ellipse cx="${x}" cy="252" rx="${rx}" ry="${ry}" fill="${C.ojos}"/>
      <ellipse cx="${x}" cy="${258}" rx="${rx * 0.72}" ry="${ry * 0.62}" fill="${C.iris}"/>
      <circle cx="${x - 8}" cy="240" r="9" fill="#fff"/>
      <circle cx="${x + 9}" cy="264" r="4.5" fill="#fff"/>
      <path d="M${x - rx - 2} ${252 - ry + 8} l-9 -7 M${x + rx + 2} ${252 - ry + 8} l9 -7" stroke="${C.ojos}" stroke-width="5" stroke-linecap="round"/>`).join('');
  }
  const cejaY = sorpresa ? 198 : 210;
  const cejas = [150, 250].map((x) => `<path d="M${x - 20} ${cejaY + 4} Q${x} ${cejaY - 6} ${x + 20} ${cejaY + 4}" stroke="${C.peloLinea}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('');

  // ----- Boca -----
  let boca;
  if (feliz) {
    // Sonrisa grande: se ve que le falta un diente de adelante
    boca = `
      <path d="M168 298 Q200 352 232 298 Z" fill="#8e2a3b" stroke="#6b1d2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="M176 300 h14 v10 q-7 4 -14 0 Z" fill="#fff"/>
      <path d="M204 300 h11 v9 q-6 4 -11 0 Z" fill="#fff"/>
      <path d="M218 300 h8 l-2 7 q-3 2 -6 0 Z" fill="#fff"/>
      <ellipse cx="200" cy="330" rx="14" ry="8" fill="#ff7d96"/>`;
  } else if (sorpresa) {
    boca = `<ellipse cx="200" cy="312" rx="15" ry="19" fill="#8e2a3b" stroke="#6b1d2b" stroke-width="5"/>`;
  } else {
    boca = `<path d="M178 302 Q200 322 222 302" stroke="#8e2a3b" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ROMA_W}" height="${ROMA_H}" viewBox="0 0 ${ROMA_W} ${ROMA_H}">
  <defs>
    <linearGradient id="pelo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.pelo}"/>
      <stop offset="0.62" stop-color="${C.peloMedio}"/>
      <stop offset="1" stop-color="${C.peloPuntas}"/>
    </linearGradient>
  </defs>
  <!-- pelo de atrás (largo y lacio, con puntas más claras) -->
  <path d="M70 230 C40 50 360 50 330 230 L344 440 Q336 470 312 452 Q300 474 282 452 L276 330 L124 330 L118 452 Q100 474 88 452 Q64 470 56 440 Z"
        fill="url(#pelo)" stroke="${C.peloLinea}" stroke-width="5" stroke-linejoin="round"/>
  ${pierna(piernaI)}${pierna(piernaD)}
  <!-- remera blanca con flores azules -->
  <path d="M142 352 Q200 336 258 352 L268 488 Q200 500 132 488 Z" fill="${C.remera}" stroke="${C.remeraLinea}" stroke-width="5" stroke-linejoin="round"/>
  ${flor(176, 420, 11)}${flor(222, 440, 13)}${flor(196, 468, 8)}${flor(240, 404, 7)}
  ${feliz ? '' : brazo(-1) + brazo(1)}
  <!-- cuello -->
  <rect x="184" y="318" width="32" height="34" rx="10" fill="${C.pielSombra}"/>
  <!-- collar plateado con corazón -->
  <path d="M170 344 Q200 386 230 344" stroke="${C.plata}" stroke-width="3.5" fill="none"/>
  <path d="M200 392 l-10 -10 a6 6 0 0 1 10 -7 a6 6 0 0 1 10 7 Z" fill="${C.plata}" stroke="#97a1b3" stroke-width="2"/>
  <!-- orejas y aritos -->
  <circle cx="78" cy="262" r="20" fill="${C.piel}" stroke="${C.pielSombra}" stroke-width="5"/>
  <circle cx="322" cy="262" r="20" fill="${C.piel}" stroke="${C.pielSombra}" stroke-width="5"/>
  <circle cx="76" cy="284" r="6" fill="${C.oro}"/><circle cx="324" cy="284" r="6" fill="${C.oro}"/>
  <!-- cara -->
  <ellipse cx="200" cy="236" rx="124" ry="114" fill="${C.piel}" stroke="${C.pielSombra}" stroke-width="5"/>
  <ellipse cx="126" cy="292" rx="24" ry="14" fill="${C.cachete}" opacity="0.55"/>
  <ellipse cx="274" cy="292" rx="24" ry="14" fill="${C.cachete}" opacity="0.55"/>
  ${ojos}${cejas}
  <path d="M194 282 Q200 288 206 282" stroke="${C.pielSombra}" stroke-width="5" stroke-linecap="round" fill="none"/>
  ${boca}
  <!-- pelo de adelante, raya al costado -->
  <path d="M72 256 C50 36 350 36 328 256 C320 200 296 166 252 152 C214 142 190 156 164 140 C132 156 94 186 72 256 Z"
        fill="url(#pelo)" stroke="${C.peloLinea}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M164 140 C152 120 150 104 156 90" stroke="${C.peloLinea}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M120 140 Q140 128 158 120 M240 128 Q280 136 300 168" stroke="#b07a48" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
  <!-- mechones que caen adelante de los hombros -->
  <path d="M86 236 C70 300 78 380 96 430 Q108 446 116 428 C108 370 106 300 112 250 Z" fill="url(#pelo)" stroke="${C.peloLinea}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M314 236 C330 300 322 380 304 430 Q292 446 284 428 C292 370 294 300 288 250 Z" fill="url(#pelo)" stroke="${C.peloLinea}" stroke-width="5" stroke-linejoin="round"/>
  ${feliz ? brazo(-1) + brazo(1) : ''}
</svg>`;
}

const POSES_ROMA = ['quieta', 'paso1', 'paso2', 'feliz', 'sorpresa', 'parpadeo'];

// Carga todas las poses como texturas: roma_quieta, roma_feliz, etc.
function cargarRoma(escena, escala = 1) {
  for (const pose of POSES_ROMA) {
    const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(romaSVG(pose))));
    escena.load.svg('roma_' + pose, url, { width: ROMA_W * escala, height: ROMA_H * escala });
  }
}

// Roma en pantalla: parpadea sola, camina, festeja y se sorprende.
class Roma {
  constructor(escena, x, y, escala = 1) {
    this.escena = escena;
    this.spr = escena.add.image(x, y, 'roma_quieta').setOrigin(0.5, 1).setScale(escala);
    this.escalaBase = escala;
    this.pose = 'quieta';
    this.ocupada = false;
    this._timer = escena.time.addEvent({ delay: 2600, loop: true, callback: () => this.parpadear() });
    this.respirar();
  }
  respirar() {
    this.tweenResp = this.escena.tweens.add({
      targets: this.spr, scaleY: this.escalaBase * 1.015, scaleX: this.escalaBase * 0.995,
      duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });
  }
  ponerPose(pose) { this.pose = pose; this.spr.setTexture('roma_' + pose); }
  parpadear() {
    if (this.ocupada || this.pose !== 'quieta') return;
    this.spr.setTexture('roma_parpadeo');
    this.escena.time.delayedCall(130, () => { if (this.pose === 'quieta') this.spr.setTexture('roma_quieta'); });
  }
  // Salta de alegría (sonrisa con el dientito)
  festejar(veces = 2, luego) {
    this.ocupada = true;
    this.ponerPose('feliz');
    const y0 = this.spr.y;
    this.escena.tweens.add({
      targets: this.spr, y: y0 - 70, duration: 230, yoyo: true, repeat: veces - 1, ease: 'Quad.Out',
      onComplete: () => { this.spr.y = y0; this.escena.time.delayedCall(500, () => { this.ocupada = false; this.ponerPose('quieta'); if (luego) luego(); }); },
    });
  }
  sorprenderse(ms = 900) {
    this.ocupada = true;
    this.ponerPose('sorpresa');
    this.escena.tweens.add({ targets: this.spr, scaleX: this.escalaBase * 1.08, scaleY: this.escalaBase * 0.92, duration: 90, yoyo: true });
    this.escena.time.delayedCall(ms, () => { this.ocupada = false; this.ponerPose('quieta'); });
  }
  // Camina hasta x (alternando los pasos)
  caminarA(x, luego) {
    this.ocupada = true;
    let paso = 0;
    const anim = this.escena.time.addEvent({ delay: 160, loop: true, callback: () => this.ponerPose(++paso % 2 ? 'paso1' : 'paso2') });
    this.spr.setFlipX(x < this.spr.x);
    this.escena.tweens.add({
      targets: this.spr, x, duration: Math.abs(x - this.spr.x) * 3.2,
      onComplete: () => { anim.remove(); this.ponerPose('quieta'); this.spr.setFlipX(false); this.ocupada = false; if (luego) luego(); },
    });
  }
}
