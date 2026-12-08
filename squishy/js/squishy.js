// =====================================================================
// SQUISHY BLANDITO: el corazón del juego.
// Cada squishy es un "cuerpo blando": un anillo de puntos con resortes.
// Cuando el dedo aprieta, los puntos cercanos se hunden y todo el cuerpo
// se aplasta; al soltar, rebota y tiembla como gelatina.
// Se dibuja en un canvas propio (con degradés y carita) que Phaser muestra.
// =====================================================================

// ---------- Formas (cómo es el squishy en reposo) ----------
// Devuelven el radio para un ángulo (0 = derecha, -PI/2 = arriba).
function superelipse(a, b, n) {
  return (ang) => {
    const c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang));
    return Math.pow(Math.pow(c / a, n) + Math.pow(s / b, n), -1 / n);
  };
}
const FORMAS = {
  // Bao: cúpula redonda arriba, base chata abajo
  bao: (ang) => (Math.sin(ang) < 0 ? superelipse(205, 175, 2.2) : superelipse(205, 95, 4))(ang),
  // Cubito de manteca
  cubo: superelipse(170, 150, 5),
  // Calabaza: ancha, con un hundimiento donde nace el cabito
  calabaza: (ang) => {
    const base = superelipse(235, 185, 2.4)(ang);
    const d = ang + Math.PI / 2;
    return base * (1 - 0.09 * Math.exp(-(d * d) / 0.05));
  },
  // Dumpling: redondo, con el borde de arriba ondulado (el repulgue)
  dumpling: (ang) => {
    const arriba = Math.sin(ang) < 0;
    const r = (arriba ? superelipse(200, 190, 2) : superelipse(200, 85, 3.5))(ang);
    return arriba ? r * (1 + 0.035 * Math.cos(ang * 14) * Math.min(1, -Math.sin(ang) * 1.5)) : r;
  },
  circulo: () => 180,
  // Fantasmita: cúpula arriba y borde de abajo ondulado
  fantasma: (ang) => Math.sin(ang) < 0 ? superelipse(150, 190, 2)(ang) : superelipse(150, 115, 3)(ang) * (1 + 0.09 * Math.cos(ang * 7)),
  // Gatito: redondito (las orejas se dibujan aparte)
  gatito: superelipse(190, 165, 2.3),
  // Bolita chica (murciélago y arañita)
  bolita: superelipse(150, 140, 2.1),
  // Gelatina: molde con canaletas
  gelatina: (ang) => superelipse(185, 170, 3.2)(ang) * (1 + 0.035 * Math.cos(ang * 10)),
  // ---- Temporada 2 ----
  // Dona: ancha y bajita
  dona: superelipse(225, 150, 2.3),
  // Cupcake: copete redondo arriba y pirotín que se angosta abajo
  cupcake: (ang) => Math.sin(ang) < 0 ? superelipse(200, 215, 2)(ang) : superelipse(200, 165, 5)(ang) * (1 - 0.18 * Math.sin(ang)),
  // Malvavisco: cilindro parado
  cilindro: superelipse(150, 180, 3.6),
  // Osito de gomita: panzón (las orejitas se dibujan aparte)
  osito: superelipse(170, 190, 2.4),
  // Galletita: redonda con el borde apenas irregular
  // Pingüino: ovalado y paradito
  pinguino: superelipse(165, 200, 2.3),
  // Helado: bocha redonda arriba y cucurucho en punta abajo
  helado: (ang) => Math.sin(ang) < 0 ? superelipse(190, 175, 2.2)(ang) : superelipse(190, 250, 1.25)(ang),
  // Foquita: larga y bajita
  foca: superelipse(220, 150, 2.4),
  // Muñequito de nieve: dos bolas (la de arriba más chica), con cinturita
  munieco: (ang) => {
    const base = superelipse(175, 215, 2.2)(ang);
    // cinturita a los dos costados, un poco arriba del medio (ángulos -0.32 y PI + 0.32)
    const cintura = 0.2 * Math.exp(-((ang + 0.32) ** 2) / 0.06) + 0.2 * Math.exp(-((ang - Math.PI - 0.32) ** 2) / 0.06);
    // la bola de arriba es más chica
    const arriba = Math.sin(ang) < -0.3 ? 0.84 + 0.16 * (1 - Math.min(1, (-Math.sin(ang) - 0.3) / 0.7)) : 1;
    return base * (1 - cintura) * arriba;
  },
  // ---- Mar Burbuja ----
  // Pulpo: cabeza redonda (los tentáculos se dibujan aparte)
  pulpo: (ang) => Math.sin(ang) < 0 ? superelipse(170, 200, 2.1)(ang) : superelipse(170, 70, 3)(ang),
  // Ballena: larga, con la panza redonda
  ballena: (ang) => Math.sin(ang) < 0 ? superelipse(235, 150, 2.2)(ang) : superelipse(235, 95, 2.6)(ang),
  // Estrella de mar: cinco puntas redondeadas (una para arriba)
  estrella: (ang) => 200 * (0.68 + 0.32 * Math.cos(5 * (ang + Math.PI / 2))) * (Math.sin(ang) > 0.55 ? 0.97 : 1),
  // Ajolote: cabezón y ancho
  ajolote: superelipse(195, 160, 2.4),
  // Medusa: sombrerito arriba y abajo cortito
  medusa: (ang) => Math.sin(ang) < 0 ? superelipse(185, 170, 2.2)(ang) : superelipse(185, 60, 4)(ang) * (1 + 0.06 * Math.cos(ang * 9)),
  // ---- Reino de las Nubes ----
  // Nubecita: ancha, con bultitos arriba
  nube: (ang) => superelipse(220, 150, 2.3)(ang) * (Math.sin(ang) < 0 ? 1 + 0.1 * Math.abs(Math.cos(ang * 3.5)) : 1),
  // Unicornio: redondito
  unicornio: superelipse(185, 175, 2.3),
  // Estrellita: estrella de puntas gorditas
  estrellita: (ang) => 205 * (0.8 + 0.2 * Math.cos(5 * (ang + Math.PI / 2))),
  // Arcoíris: cúpula con base chata
  arco: (ang) => Math.sin(ang) < 0 ? superelipse(215, 190, 2.1)(ang) : superelipse(215, 70, 4)(ang),
  // Reina Chicle: una burbuja de chicle grandota
  burbuja: (ang) => superelipse(205, 195, 2.05)(ang) * (1 + 0.02 * Math.cos(ang * 6)),
  galleta: (ang) => superelipse(195, 178, 2)(ang) * (1 + 0.025 * Math.cos(ang * 9) + 0.015 * Math.cos(ang * 5 + 1)),
};

// ---------- Apariencias (forma Halloween y forma normal) ----------
// colores: base, claro (brillo), oscuro (borde del degradé), linea (contorno)
const APARIENCIAS = {
  bao_halloween: {
    forma: 'bao', base: '#b8b1d8', claro: '#f1eeff', oscuro: '#7a70a8', linea: '#4a3d78',
    alpha: 0.93, cara: 'malo', extras: ['baba'],
  },
  bao_normal: {
    forma: 'bao', base: '#fbf5ea', claro: '#ffffff', oscuro: '#e6d7bd', linea: '#b49e7c',
    alpha: 1, cara: 'dormido', extras: ['pliegues'],
  },
  calabazon: {
    forma: 'calabaza', base: '#ff8a1e', claro: '#ffc56e', oscuro: '#d4520a', linea: '#7a2e05',
    alpha: 1, cara: 'calabazon', extras: ['gajos', 'cabito', 'sombrero'],
  },
  dumpling_halloween: {
    forma: 'dumpling', base: '#6f8fa6', claro: '#b9d3e3', oscuro: '#3f5a70', linea: '#24384a',
    alpha: 1, cara: 'malo', extras: [],
  },
  dumpling_normal: {
    forma: 'dumpling', base: '#7fd3ee', claro: '#dcf7ff', oscuro: '#3fa6cc', linea: '#1d6f8f',
    alpha: 1, cara: 'feliz', extras: ['pliegues'],
  },
  manteca_halloween: {
    forma: 'cubo', base: '#b9c75a', claro: '#eef5b0', oscuro: '#7d8a2c', linea: '#4a4214',
    alpha: 1, cara: 'malo', extras: ['charco', 'baba'],
  },
  // ---- Temporada 2: Pueblo Dulce (forma "pegajosa" con chicle y forma normal) ----
  dona_chicle: {
    forma: 'dona', base: '#a8855f', claro: '#d8bf9a', oscuro: '#6e5236', linea: '#3d2a17', alpha: 1, cara: 'malo',
    extras: ['glaseado', 'granas', 'chicle'], glaseado: '#9a6f9e', granas: ['#6b5a7a', '#8a7a99', '#5a4a6b'],
  },
  dona_normal: {
    forma: 'dona', base: '#f0b46a', claro: '#ffe0b0', oscuro: '#c47f35', linea: '#7a4a1a', alpha: 1, cara: 'feliz',
    extras: ['glaseado', 'granas'], glaseado: '#ff8fc8', granas: ['#7fd3ee', '#ffe14d', '#9be58a', '#ffffff', '#c9a7ff'],
  },
  cupcake_chicle: {
    forma: 'cupcake', base: '#a99ab8', claro: '#d6cce0', oscuro: '#6f6082', linea: '#3a2f48', alpha: 1, cara: 'malo',
    extras: ['pirotin', 'cereza', 'chicle'], papel: '#6a7a8a', cereza: '#6b2a4a',
  },
  cupcake_normal: {
    forma: 'cupcake', base: '#ffc2e0', claro: '#fff0f8', oscuro: '#f08ac0', linea: '#a33a6a', alpha: 1, cara: 'feliz',
    extras: ['pirotin', 'cereza', 'granas'], papel: '#7fd3ee', cereza: '#ff2d55', granas: ['#ffe14d', '#9be58a', '#ffffff'],
  },
  malvavisco_chicle: {
    forma: 'cilindro', base: '#b5aebf', claro: '#e0dbe6', oscuro: '#7c7488', linea: '#433b4f', alpha: 1, cara: 'malo',
    extras: ['chicle'],
  },
  malvavisco_normal: {
    forma: 'cilindro', base: '#fff3f8', claro: '#ffffff', oscuro: '#f5c8de', linea: '#c27a9e', alpha: 1, cara: 'feliz',
    extras: ['tostadito'],
  },
  osito_chicle: {
    forma: 'osito', base: '#7d6a8f', claro: '#b8a8c8', oscuro: '#4d3d5e', linea: '#2a1f36', alpha: 0.88, cara: 'malo',
    extras: ['orejitas', 'chicle'],
  },
  osito_normal: {
    forma: 'osito', base: '#ff5a5a', claro: '#ffb3b3', oscuro: '#d12a2a', linea: '#7a1010', alpha: 0.86, cara: 'feliz',
    extras: ['orejitas', 'panza'],
  },
  galletita_chicle: {
    forma: 'galleta', base: '#9c8670', claro: '#c9b8a0', oscuro: '#6b5844', linea: '#3a2c1e', alpha: 1, cara: 'malo',
    extras: ['chispas', 'grietas', 'chicle'],
  },
  galletita_normal: {
    forma: 'galleta', base: '#e8b46a', claro: '#ffe0a8', oscuro: '#b97a35', linea: '#6b3f12', alpha: 1, cara: 'feliz',
    extras: ['chispas'],
  },
  // ---- Temporada 2: Polo Squishy ----
  pinguino_chicle: {
    forma: 'pinguino', base: '#4a4f63', claro: '#7d8296', oscuro: '#2a2d3b', linea: '#15161e', alpha: 1, cara: 'malo',
    extras: ['patitas', 'aletitas', 'mascara', 'chicle'], mascara: '#d8d4e0', patitas: '#a8865a',
  },
  pinguino_normal: {
    forma: 'pinguino', base: '#3a5a9a', claro: '#7fa2e0', oscuro: '#223a6e', linea: '#142447', alpha: 1, cara: 'feliz',
    extras: ['patitas', 'aletitas', 'mascara', 'gorrito'], mascara: '#ffffff', patitas: '#ffa53a', gorrito: '#ff7eb6',
  },
  helado_chicle: {
    forma: 'helado', base: '#a58fae', claro: '#d6c6dc', oscuro: '#6e5a78', linea: '#3a2b42', alpha: 1, cara: 'malo', caraY: -0.32,
    extras: ['cono', 'chorreado', 'chicle'], cono: '#a8906a', chorreado: '#8d7596',
  },
  helado_normal: {
    forma: 'helado', base: '#ffc2e0', claro: '#fff0f8', oscuro: '#f08ac0', linea: '#a33a6a', alpha: 1, cara: 'feliz', caraY: -0.32,
    extras: ['cono', 'chorreado', 'cereza'], cono: '#e8b060', chorreado: '#ff9fd0', cereza: '#ff2d55',
  },
  foca_chicle: {
    forma: 'foca', base: '#8a8a99', claro: '#c0c0cc', oscuro: '#5a5a6b', linea: '#2e2e3a', alpha: 1, cara: 'malo',
    extras: ['aletitas', 'bigotes', 'chicle'],
  },
  foca_normal: {
    forma: 'foca', base: '#d4dff0', claro: '#ffffff', oscuro: '#9fb2d0', linea: '#4a5f82', alpha: 1, cara: 'feliz',
    extras: ['aletitas', 'bigotes', 'manchitas'],
  },
  nieve_chicle: {
    forma: 'munieco', base: '#c6c2d0', claro: '#ecebf2', oscuro: '#8f8a9e', linea: '#4a4558', alpha: 1, cara: 'malo', caraY: -0.42, caraTam: 0.8,
    extras: ['botones', 'gorrito', 'chicle'], gorrito: '#6b6480',
  },
  nieve_normal: {
    forma: 'munieco', base: '#f4f8ff', claro: '#ffffff', oscuro: '#c8d6ef', linea: '#5a6f96', alpha: 1, cara: 'feliz', caraY: -0.42, caraTam: 0.8,
    extras: ['botones', 'gorrito', 'bufanda'], gorrito: '#7fd3ee', bufanda: '#ff5a7a',
  },
  oso_chicle: {
    forma: 'osito', base: '#b3b0c0', claro: '#dddbe6', oscuro: '#7d7a8f', linea: '#3f3c4f', alpha: 1, cara: 'malo',
    extras: ['orejitas', 'hocico', 'chicle'],
  },
  oso_normal: {
    forma: 'osito', base: '#f4f8ff', claro: '#ffffff', oscuro: '#c8d6ef', linea: '#5a6f96', alpha: 1, cara: 'feliz',
    extras: ['orejitas', 'hocico'],
  },
  // ---- Temporada 2: Mar Burbuja ----
  pulpo_chicle: {
    forma: 'pulpo', base: '#8a6f8f', claro: '#bba4bf', oscuro: '#5a445f', linea: '#2e2033', alpha: 1, cara: 'malo', caraY: -0.45,
    extras: ['tentaculos', 'chicle'],
  },
  pulpo_normal: {
    forma: 'pulpo', base: '#ff8fa8', claro: '#ffd0dc', oscuro: '#e0587a', linea: '#8a1f3e', alpha: 1, cara: 'feliz', caraY: -0.45,
    extras: ['tentaculos', 'lunares'],
  },
  ballena_chicle: {
    forma: 'ballena', base: '#5f6a80', claro: '#929cb2', oscuro: '#3a4254', linea: '#1c212c', alpha: 1, cara: 'malo',
    extras: ['colita', 'panzaRayas', 'chicle'],
  },
  ballena_normal: {
    forma: 'ballena', base: '#6fa8ff', claro: '#c2dcff', oscuro: '#3f74d0', linea: '#1a3a7a', alpha: 1, cara: 'feliz',
    extras: ['colita', 'panzaRayas', 'chorro'],
  },
  estrellamar_chicle: {
    forma: 'estrella', base: '#a8826a', claro: '#d6bca8', oscuro: '#6f5442', linea: '#3a2a1f', alpha: 1, cara: 'malo', caraTam: 0.85,
    extras: ['puntitos', 'chicle'],
  },
  estrellamar_normal: {
    forma: 'estrella', base: '#ffb35a', claro: '#ffe0b0', oscuro: '#e67a2a', linea: '#8a3f0a', alpha: 1, cara: 'feliz', caraTam: 0.85,
    extras: ['puntitos'],
  },
  ajolote_chicle: {
    forma: 'ajolote', base: '#a89aa8', claro: '#d8ced8', oscuro: '#6f626f', linea: '#382f38', alpha: 1, cara: 'malo',
    extras: ['branquias', 'chicle'], branquias: '#7a5f7a',
  },
  ajolote_normal: {
    forma: 'ajolote', base: '#ffc2dc', claro: '#fff0f6', oscuro: '#f08ab8', linea: '#a33a6a', alpha: 1, cara: 'feliz',
    extras: ['branquias'], branquias: '#ff5a9a',
  },
  medusa_chicle: {
    forma: 'medusa', base: '#9f8fb8', claro: '#d2c8e0', oscuro: '#6a5a85', linea: '#342a48', alpha: 0.85, cara: 'malo', caraY: -0.15,
    extras: ['tiras', 'chicle'], tiras: '#8a7aa8',
  },
  medusa_normal: {
    forma: 'medusa', base: '#c9a7ff', claro: '#f1e6ff', oscuro: '#9b7ad0', linea: '#5b3a8a', alpha: 0.85, cara: 'feliz', caraY: -0.15,
    extras: ['tiras', 'brillito'], tiras: '#e0b8ff',
  },
  // ---- Temporada 2: Reino de las Nubes ----
  nube_chicle: {
    forma: 'nube', base: '#b0aac0', claro: '#e0dce8', oscuro: '#7a7490', linea: '#3e3a50', alpha: 1, cara: 'malo',
    extras: ['chicle'],
  },
  nube_normal: {
    forma: 'nube', base: '#f4f0ff', claro: '#ffffff', oscuro: '#c8bce8', linea: '#7a6aa8', alpha: 1, cara: 'feliz',
    extras: ['gotitas'],
  },
  unicornio_chicle: {
    forma: 'unicornio', base: '#bdb4c8', claro: '#e6e0ee', oscuro: '#857a94', linea: '#433a52', alpha: 1, cara: 'malo',
    extras: ['melena', 'cuerno', 'chicle'], melena: ['#8a7a96', '#a090ac', '#7a6a86'], cuerno: '#b8a878',
  },
  unicornio_normal: {
    forma: 'unicornio', base: '#ffffff', claro: '#ffffff', oscuro: '#e8dcf8', linea: '#8a6ab8', alpha: 1, cara: 'feliz',
    extras: ['melena', 'cuerno'], melena: ['#ff7eb6', '#ffe14d', '#7fd3ee', '#c9a7ff'], cuerno: '#ffd23a',
  },
  estrellita_chicle: {
    forma: 'estrellita', base: '#b8a878', claro: '#e0d6b0', oscuro: '#80744a', linea: '#433b20', alpha: 1, cara: 'malo', caraTam: 0.9,
    extras: ['chicle'],
  },
  estrellita_normal: {
    forma: 'estrellita', base: '#ffe14d', claro: '#fff8c8', oscuro: '#f0b020', linea: '#a07000', alpha: 1, cara: 'feliz', caraTam: 0.9,
    extras: ['destellos'],
  },
  arcoiris_chicle: {
    forma: 'arco', base: '#b4a8bc', claro: '#ddd4e4', oscuro: '#7c7088', linea: '#3e3448', alpha: 1, cara: 'malo', caraY: 0.22, caraTam: 0.8,
    extras: ['arcoiris', 'chicle'], franjas: ['#9a8090', '#a89a80', '#8a9a88', '#80909e', '#9488a4'],
  },
  arcoiris_normal: {
    forma: 'arco', base: '#ffffff', claro: '#ffffff', oscuro: '#f0e8ff', linea: '#8a6ab8', alpha: 1, cara: 'feliz', caraY: 0.22, caraTam: 0.8,
    extras: ['arcoiris'], franjas: ['#ff6b7a', '#ffa53a', '#ffe14d', '#7ee08a', '#7fc8ff', '#b48cff'],
  },
  reina: {   // la Reina Chicle (jefa de la Temporada 2)
    forma: 'burbuja', base: '#ff6fb5', claro: '#ffd0ea', oscuro: '#d13a8a', linea: '#7a1550', alpha: 0.95, cara: 'malo',
    extras: ['corona', 'burbujita'],
  },
  reina_buena: {
    forma: 'burbuja', base: '#ffb3dc', claro: '#fff0f8', oscuro: '#f07ab8', linea: '#a33a6a', alpha: 0.95, cara: 'feliz',
    extras: ['corona'],
  },
  senuelo: {   // fantasmita de mentira (nivel del caramelo)
    forma: 'fantasma', base: '#8e8a99', claro: '#c9c6d2', oscuro: '#5e5a6b', linea: '#34313d',
    alpha: 0.9, cara: 'misterio', extras: [],
  },
  misterio: {
    forma: 'circulo', base: '#3d2470', claro: '#6b4aa8', oscuro: '#22113f', linea: '#150829',
    alpha: 0.9, cara: 'misterio', extras: [],
  },
  gatito_halloween: {
    forma: 'gatito', base: '#6a5a8a', claro: '#a99cc8', oscuro: '#3c2f5c', linea: '#22173a',
    alpha: 1, cara: 'malo', extras: ['capa', 'orejas', 'tricolor', 'bigotes'], tri: ['#4f6f86', '#5c7a52'],
  },
  gatito_normal: {
    forma: 'gatito', base: '#ff9fc8', claro: '#ffe0ef', oscuro: '#e46a9e', linea: '#a33a6a',
    alpha: 1, cara: 'feliz', extras: ['orejas', 'tricolor', 'bigotes'], tri: ['#8fdcf5', '#a6ec8f'],
  },
  murcielago_halloween: {
    forma: 'bolita', base: '#5b3a8a', claro: '#9b7ad0', oscuro: '#331d57', linea: '#1c0d33',
    alpha: 1, cara: 'malo', extras: ['alas', 'orejas'],
  },
  murcielago_normal: {
    forma: 'bolita', base: '#c9a7ff', claro: '#f1e6ff', oscuro: '#9b7ad0', linea: '#5b3a8a',
    alpha: 1, cara: 'dormido', extras: ['alas', 'orejas'],
  },
  gelatina_halloween: {
    forma: 'gelatina', base: '#7fc97a', claro: '#d4f5c4', oscuro: '#3f8a45', linea: '#1f4a24',
    alpha: 0.9, cara: 'malo', extras: ['puntadas'],
  },
  gelatina_normal: {
    forma: 'gelatina', base: '#ff5a7a', claro: '#ffc2cf', oscuro: '#d12a50', linea: '#8a1530',
    alpha: 0.88, cara: 'feliz', extras: [],
  },
  arana_halloween: {
    forma: 'bolita', base: '#3a2a4a', claro: '#76628c', oscuro: '#1c1226', linea: '#0e0816',
    alpha: 1, cara: 'malo', extras: ['patas'],
  },
  arana_normal: {
    forma: 'bolita', base: '#ffa6cf', claro: '#ffe3f0', oscuro: '#e06a9e', linea: '#a33a6a',
    alpha: 1, cara: 'feliz', extras: ['patas', 'monito'],
  },
  caramelo_halloween: {
    forma: 'fantasma', base: '#d9d2f0', claro: '#ffffff', oscuro: '#9a8fc4', linea: '#5a4a8a',
    alpha: 0.88, cara: 'malo', extras: ['envoltorio', 'rayas'], rayas: 'rgba(140,60,200,0.32)', papel: '#8b3fd0',
  },
  caramelo_normal: {
    forma: 'fantasma', base: '#ffb3d1', claro: '#fff0f6', oscuro: '#ff7eb6', linea: '#a33a6a',
    alpha: 0.96, cara: 'feliz', extras: ['envoltorio', 'rayas'], rayas: 'rgba(255,255,255,0.6)', papel: '#7fd3ee',
  },
  calabazon_bueno: {
    forma: 'calabaza', base: '#ffa040', claro: '#ffdca6', oscuro: '#e0701c', linea: '#8a3a08',
    alpha: 1, cara: 'feliz', extras: ['gajos', 'cabito'],
  },
  manteca_normal: {
    forma: 'cubo', base: '#ffe37a', claro: '#fff8d2', oscuro: '#f2c440', linea: '#b88a12',
    alpha: 1, cara: 'feliz', extras: ['rulito'],
  },
};

const N_PUNTOS = 44;
const TAM_W = 640, TAM_H = 600;          // tamaño del canvas de cada squishy
const PISO_X = TAM_W / 2, PISO_Y = 540;  // dónde "apoya" (abajo al centro)

let contadorSquishy = 0;

class Squishy {
  // escena: la escena de Phaser · x,y: dónde apoya (abajo al centro) · apariencia: clave de APARIENCIAS
  constructor(escena, x, y, apariencia, escala = 1) {
    this.escena = escena;
    this.clave = 'squishy_' + (++contadorSquishy);
    this.tex = escena.textures.createCanvas(this.clave, TAM_W, TAM_H);
    this.ctx = this.tex.getContext();
    this.img = escena.add.image(x, y, this.clave).setOrigin(PISO_X / TAM_W, PISO_Y / TAM_H).setScale(escala);
    this.d = new Float32Array(N_PUNTOS);   // cuánto se hundió cada punto (px)
    this.v = new Float32Array(N_PUNTOS);   // velocidad de cada punto
    this.sx = 1; this.sy = 1; this.vsx = 0; this.vsy = 0; // aplastado general
    this.apriete = 0;        // 0 = suelto, 1 = apretado a fondo
    this.dedo = null;        // punto donde apoya el dedo (coordenadas del canvas)
    this.t = Math.random() * 10;
    this.cambiarApariencia(apariencia);
    this.mientrasApreto = false;
    this.habilitado = true;
    this.alApretar = null;   // (apriete) => {} al empezar a apretar
    this.alSoltar = null;    // (aprieteMaximo) => {} al soltar

    // Toques
    this.img.setInteractive({ pixelPerfect: false, useHandCursor: true, hitArea: new Phaser.Geom.Ellipse(PISO_X, PISO_Y - this.altoReposo / 2, this.anchoReposo * 2.3, this.altoReposo * 1.25), hitAreaCallback: Phaser.Geom.Ellipse.Contains });
    this.img.on('pointerdown', (p) => this.empezar(p));
    this._mover = (p) => { if (this.mientrasApreto && p.id === this.idDedo) this.dedo = this.aLocal(p); };
    this._fin = (p) => { if (this.mientrasApreto && p.id === this.idDedo) this.terminar(); };
    escena.input.on('pointermove', this._mover);
    escena.input.on('pointerup', this._fin);
    escena.input.on('pointerupoutside', this._fin);
    this._update = (_t, dt) => this.paso(Math.min(dt, 40) / 1000, Math.min(dt, 250) / 1000);
    escena.events.on('update', this._update);
    escena.events.once('shutdown', () => this.destruir());
  }

  cambiarApariencia(nombre) {
    this.forzarDibujo = true;
    this.ap = APARIENCIAS[nombre];
    this.nombreApariencia = nombre;
    const forma = FORMAS[this.ap.forma];
    // Puntos de reposo alrededor del centro; después se corre todo para que apoye en y = 0
    const pts = [];
    for (let i = 0; i < N_PUNTOS; i++) {
      const ang = -Math.PI / 2 + (i / N_PUNTOS) * Math.PI * 2;
      const r = forma(ang);
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r });
    }
    const abajo = Math.max(...pts.map((p) => p.y));
    this.reposo = pts.map((p) => ({ x: p.x, y: p.y - abajo }));
    this.centro = { x: 0, y: -abajo };
    this.anchoReposo = Math.max(...pts.map((p) => p.x));
    this.altoReposo = abajo - Math.min(...pts.map((p) => p.y));
  }

  aLocal(p) {
    const s = this.img.scaleX;
    return { x: (p.x - this.img.x) / s, y: (p.y - this.img.y) / s };
  }

  empezar(p) {
    if (!this.habilitado || this.mientrasApreto) return;
    this.mientrasApreto = true;
    this.idDedo = p.id;
    this.dedo = this.aLocal(p);
    this.aprieteMax = 0;
    this.tInicio = performance.now();
    this.aprieteInicial = this.apriete;
    // Pequeño golpe inicial: se hunde un poquito ya
    for (let i = 0; i < N_PUNTOS; i++) this.v[i] -= 120 * this.pesoDedo(i);
    if (this.alApretar) this.alApretar();
  }

  terminar() {
    // el apriete final se mide con el reloj real (por si el celular va lento)
    this.apriete = Math.min(1, this.aprieteInicial + (performance.now() - this.tInicio) / 550);
    this.aprieteMax = Math.max(this.aprieteMax, this.apriete);
    this.mientrasApreto = false;
    // Al soltar, rebota hacia arriba (el resorte hace el resto)
    this.vsy += 2.2 * this.apriete;
    this.vsx -= 1.6 * this.apriete;
    const max = this.aprieteMax;
    this.dedo = null;
    // cada squishy tiene su vocecita al soltarlo
    const quien = this.nombreApariencia.split('_')[0];
    Sonido.voz(quien, this.nombreApariencia.endsWith('halloween') || this.nombreApariencia.endsWith('chicle') || quien === 'calabazon' && this.nombreApariencia === 'calabazon');
    if (this.alSoltar) this.alSoltar(max);
  }

  // Empujoncito desde código (por ejemplo, cuando se ríe o aparece)
  sacudir(fuerza = 1) {
    this.vsy -= 2.5 * fuerza; this.vsx += 2 * fuerza;
    for (let i = 0; i < N_PUNTOS; i++) this.v[i] += (Math.random() - 0.5) * 300 * fuerza;
  }

  pesoDedo(i) {
    if (!this.dedo) return 0;
    const r = this.reposo[i];
    const dx = r.x - this.dedo.x, dy = r.y - this.dedo.y;
    return Math.exp(-(dx * dx + dy * dy) / (2 * 110 * 110));
  }

  // Física en pasos chiquitos y fijos: así no se descontrola aunque el celular vaya lento
  paso(dt, dtReal) {
    if (this.destruido) return;  // por si lo borraron en medio de este mismo cuadro
    this.t += dt;
    // El apriete crece mientras se mantiene el dedo (con el reloj real), y baja rápido al soltar
    if (this.mientrasApreto) this.apriete = Math.min(1, this.aprieteInicial + (performance.now() - this.tInicio) / 550);
    if (this.mientrasApreto) this.aprieteMax = Math.max(this.aprieteMax, this.apriete);
    this._acum = (this._acum || 0) + dt;
    const H = 1 / 240;
    let n = 0;
    while (this._acum >= H && n < 24) { this.subpaso(H); this._acum -= H; n++; }
    if (n === 24) this._acum = 0;
    let energia = Math.abs(this.vsx) + Math.abs(this.vsy) + this.apriete;
    for (let i = 0; i < N_PUNTOS; i += 4) energia += Math.abs(this.v[i]) * 0.01;
    this._cuadro = (this._cuadro || 0) + 1;
    if (energia > 0.05 || this._cuadro % 3 === 0 || this.forzarDibujo) { this.forzarDibujo = false; this.dibujar(); }
  }

  subpaso(dt) {
    if (!this.mientrasApreto) this.apriete = Math.max(0, this.apriete - dt / 0.12);

    // Resortes de los puntos (cada uno tira a su lugar y a sus vecinos)
    const K = 260, C = 7, KV = 700, KD = 450;
    const prof = 70; // cuánto se hunde como máximo bajo el dedo
    for (let i = 0; i < N_PUNTOS; i++) {
      const a = this.d[(i + N_PUNTOS - 1) % N_PUNTOS], b = this.d[(i + 1) % N_PUNTOS];
      let f = -K * this.d[i] - C * this.v[i] + KV * (a + b - 2 * this.d[i]);
      if (this.mientrasApreto) f += KD * (-prof * this.apriete * this.pesoDedo(i) - this.d[i]);
      this.v[i] += f * dt;
    }
    for (let i = 0; i < N_PUNTOS; i++) this.d[i] = Math.max(-120, Math.min(80, this.d[i] + this.v[i] * dt));

    // Aplastado general: apretado = más bajo y más ancho; suelto = respira despacito
    const respira = Math.sin(this.t * 2.2) * 0.018;
    const objY = 1 - 0.24 * this.apriete + respira;
    const objX = 1 + 0.17 * this.apriete - respira * 0.6;
    const KS = 170, CS = 6.5;
    this.vsy += (KS * (objY - this.sy) - CS * this.vsy) * dt;
    this.vsx += (KS * (objX - this.sx) - CS * this.vsx) * dt;
    this.sy = Math.max(0.5, Math.min(1.5, this.sy + this.vsy * dt));
    this.sx = Math.max(0.6, Math.min(1.6, this.sx + this.vsx * dt));
  }

  // Posición actual de cada punto (coordenadas del canvas)
  puntos() {
    const c = this.centro, out = [];
    for (let i = 0; i < N_PUNTOS; i++) {
      const r = this.reposo[i];
      const dx = r.x - c.x, dy = r.y - c.y, len = Math.hypot(dx, dy) || 1;
      const k = 1 + this.d[i] / len;
      out.push({ x: PISO_X + (c.x + dx * k) * this.sx, y: PISO_Y + (c.y + dy * k) * this.sy });
    }
    return out;
  }

  camino(ctx, P) {
    const n = P.length;
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const m0 = mid(P[n - 1], P[0]);
    ctx.beginPath();
    ctx.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) {
      const m = mid(P[i], P[(i + 1) % n]);
      ctx.quadraticCurveTo(P[i].x, P[i].y, m.x, m.y);
    }
    ctx.closePath();
  }

  dibujar() {
    const ctx = this.ctx, ap = this.ap;
    ctx.clearRect(0, 0, TAM_W, TAM_H);
    const P = this.puntos();
    const cx = PISO_X + this.centro.x * this.sx, cy = PISO_Y + this.centro.y * this.sy;
    const A = this.anchoReposo * this.sx, B = (this.altoReposo / 2) * this.sy;

    // Sombra en el piso
    ctx.fillStyle = 'rgba(20,6,40,0.28)';
    ctx.beginPath(); ctx.ellipse(PISO_X, PISO_Y + 6, A * 0.95, 18, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.extras.includes('charco')) this.dibujarCharco(ctx, A);
    if (ap.extras.includes('capa')) this.dibujarCapa(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('alas')) this.dibujarAlas(ctx, cx, cy, A, B);
    if (ap.extras.includes('patas')) this.dibujarPatas(ctx, cx, cy, A, B);
    if (ap.extras.includes('orejas')) this.dibujarOrejas(ctx, P, cx, cy);
    if (ap.extras.includes('envoltorio')) this.dibujarEnvoltorio(ctx, cx, cy, A, B);
    if (ap.extras.includes('orejitas')) this.dibujarOrejitas(ctx, P, cx, cy);
    if (ap.extras.includes('aletitas')) this.dibujarAletitas(ctx, cx, cy, A, B);
    if (ap.extras.includes('melena')) this.dibujarMelena(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('patitas')) this.dibujarPatitas(ctx, A);
    if (ap.extras.includes('colita')) this.dibujarColita(ctx, cx, cy, A, B);
    if (ap.extras.includes('branquias')) this.dibujarBranquias(ctx, cx, cy, A, B);

    // Cuerpo con degradé (luz arriba a la izquierda)
    ctx.save();
    ctx.globalAlpha = ap.alpha;
    const g = ctx.createRadialGradient(cx - A * 0.35, cy - B * 0.55, 10, cx, cy, Math.max(A, B) * 1.25);
    g.addColorStop(0, ap.claro); g.addColorStop(0.5, ap.base); g.addColorStop(1, ap.oscuro);
    this.camino(ctx, P);
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();

    // Detalles dentro del cuerpo (recortados a su forma)
    ctx.save();
    this.camino(ctx, P); ctx.clip();
    if (ap.extras.includes('gajos')) this.dibujarGajos(ctx, cx, cy, A, B);
    if (ap.extras.includes('pliegues')) this.dibujarPliegues(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('tricolor')) this.dibujarTricolor(ctx, cx, cy, A, B);
    if (ap.extras.includes('puntadas')) this.dibujarPuntadas(ctx, cx, cy, A, B);
    if (ap.extras.includes('rayas')) this.dibujarRayas(ctx, cx, cy, A, B);
    if (ap.extras.includes('glaseado')) this.dibujarGlaseado(ctx, cx, cy, A, B);
    if (ap.extras.includes('pirotin')) this.dibujarPirotin(ctx, cx, cy, A, B);
    if (ap.extras.includes('granas')) this.dibujarGranas(ctx, cx, cy, A, B);
    if (ap.extras.includes('chispas')) this.dibujarChispas(ctx, cx, cy, A, B);
    if (ap.extras.includes('grietas')) this.dibujarGrietas(ctx, cx, cy, A, B);
    if (ap.extras.includes('mascara')) { ctx.fillStyle = ap.mascara; ctx.beginPath(); ctx.ellipse(cx, cy + B * 0.12, A * 0.7, B * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }
    if (ap.extras.includes('cono')) this.dibujarCono(ctx, cx, cy, A, B);
    if (ap.extras.includes('chorreado')) this.dibujarChorreado(ctx, cx, cy, A, B);
    if (ap.extras.includes('manchitas')) { ctx.fillStyle = 'rgba(90,110,150,0.25)'; for (const [fx, fy, r] of [[-0.6, -0.4, 16], [0.55, -0.5, 12], [0.7, 0.2, 14], [-0.75, 0.25, 10], [0.2, -0.75, 9]]) { ctx.beginPath(); ctx.arc(cx + fx * A, cy + fy * B, r, 0, Math.PI * 2); ctx.fill(); } }
    if (ap.extras.includes('botones')) { ctx.fillStyle = '#2b2b3a'; for (const fy of [0.25, 0.55, 0.82]) { ctx.beginPath(); ctx.arc(cx, cy + fy * B, 13, 0, Math.PI * 2); ctx.fill(); } }
    if (ap.extras.includes('hocico')) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(cx, cy + B * 0.32, A * 0.34, B * 0.22, 0, 0, Math.PI * 2); ctx.fill(); }
    if (ap.extras.includes('lunares')) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (const [fx, fy, r] of [[-0.55, -0.55, 18], [0.5, -0.65, 14], [0.7, -0.15, 12], [-0.7, -0.1, 11], [0.15, -0.85, 10]]) { ctx.beginPath(); ctx.arc(cx + fx * A, cy + fy * B, r, 0, Math.PI * 2); ctx.fill(); } }
    if (ap.extras.includes('panzaRayas')) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(cx, cy + B * 0.85, A * 0.75, B * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (const dy of [0.55, 0.7, 0.85]) { ctx.beginPath(); ctx.moveTo(cx - A * 0.6, cy + B * dy); ctx.lineTo(cx + A * 0.6, cy + B * dy); ctx.stroke(); } }
    if (ap.extras.includes('puntitos')) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; for (const d of [0.55, 0.8]) { ctx.beginPath(); ctx.arc(cx + Math.cos(a) * A * d, cy + Math.sin(a) * B * d, 9, 0, Math.PI * 2); ctx.fill(); } } }
    if (ap.extras.includes('arcoiris')) {
      // franjas de colores en la parte de arriba (como un arcoíris)
      const fr = ap.franjas, base = PISO_Y;
      for (let k = 0; k < fr.length; k++) { ctx.strokeStyle = fr[k]; ctx.lineWidth = 19; ctx.beginPath(); ctx.arc(cx, base, A * 1.0 - k * 18, Math.PI, 0); ctx.stroke(); }
    }
    if (ap.extras.includes('panza')) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + B * 0.35, A * 0.5, B * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
    if (ap.extras.includes('tostadito')) { const g2 = ctx.createLinearGradient(0, cy + B * 0.6, 0, cy + B); g2.addColorStop(0, 'rgba(230,170,110,0)'); g2.addColorStop(1, 'rgba(230,170,110,0.55)'); ctx.fillStyle = g2; ctx.fillRect(cx - A * 1.2, cy + B * 0.5, A * 2.4, B); }
    ctx.restore();

    // Contorno
    this.camino(ctx, P);
    ctx.lineWidth = 7; ctx.strokeStyle = ap.linea; ctx.lineJoin = 'round'; ctx.stroke();

    // Brillo
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - A * 0.45, cy - B * 0.5, A * 0.13, B * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - A * 0.28, cy - B * 0.68, A * 0.04, B * 0.035, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.extras.includes('baba')) this.dibujarBaba(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('monito')) this.dibujarMonito(ctx, P);
    if (ap.extras.includes('cabito')) this.dibujarCabito(ctx, P);
    if (ap.extras.includes('sombrero')) this.dibujarSombrero(ctx, P);
    if (ap.extras.includes('rulito')) this.dibujarRulito(ctx, P);
    if (ap.extras.includes('cereza')) this.dibujarCereza(ctx, P);
    if (ap.extras.includes('chicle')) this.dibujarChicle(ctx, P, cx, cy, A, B);
    if (ap.extras.includes('corona')) this.dibujarCorona(ctx, P);
    if (ap.extras.includes('bufanda')) this.dibujarBufanda(ctx, cx, cy, A, B);
    if (ap.extras.includes('cuerno')) this.dibujarCuerno(ctx, P);
    if (ap.extras.includes('gotitas')) { ctx.fillStyle = 'rgba(127,200,255,0.8)'; for (const [dx, f] of [[-0.5, 0], [0, 1.3], [0.5, 2.6]]) { const y = PISO_Y + 10 + ((this.t * 40 + f * 20) % 40); ctx.beginPath(); ctx.ellipse(cx + dx * A, y, 7, 10, 0, 0, Math.PI * 2); ctx.fill(); } }
    if (ap.extras.includes('destellos')) { ctx.fillStyle = '#ffffff'; for (const [fx, fy, f] of [[-1.05, -0.7, 0], [1.05, -0.5, 1.7], [0.9, 0.8, 3.1]]) { const r = 8 + 6 * Math.sin(this.t * 3 + f); const x = cx + fx * A, y = cy + fy * B; ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.5, y); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - r * 2, y); ctx.lineTo(x, y + r * 0.5); ctx.lineTo(x + r * 2, y); ctx.lineTo(x, y - r * 0.5); ctx.closePath(); ctx.fill(); } }
    if (ap.extras.includes('chorro')) this.dibujarChorro(ctx, P);
    if (ap.extras.includes('tentaculos')) this.dibujarTentaculos(ctx, cx, A);
    if (ap.extras.includes('tiras')) this.dibujarTiras(ctx, cx, cy, A, B);
    if (ap.extras.includes('brillito')) { ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.3 * Math.sin(this.t * 3)) + ')'; ctx.beginPath(); ctx.arc(cx + A * 0.4, cy - B * 0.6, 14, 0, Math.PI * 2); ctx.fill(); }
    if (ap.extras.includes('gorrito')) this.dibujarGorrito(ctx, P);
    if (ap.extras.includes('burbujita')) {
      const r = 22 + (Math.sin(this.t * 1.4) + 1) * 16, b = P[Math.round(N_PUNTOS * 0.18)];
      ctx.fillStyle = 'rgba(255,140,200,0.8)'; ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(b.x + r * 0.7, b.y - r * 0.3, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    const caraY = cy + B * (ap.caraY ?? 0.12);   // algunos squishies tienen la cara más arriba (el muñequito)
    this.dibujarCara(ctx, cx, caraY, A, B * (ap.caraTam ?? 1));
    if (ap.extras.includes('bigotes')) this.dibujarBigotes(ctx, cx, caraY, A);
    this.tex.refresh();
  }

  // ---------- Caritas ----------
  dibujarCara(ctx, cx, cy, A, B) {
    const ap = this.ap;
    const apretado = this.apriete > 0.35;
    const esc = Math.min(A, B * 1.6) / 200;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(esc * (this.sx / ((this.sx + this.sy) / 2)), esc * (this.sy / ((this.sx + this.sy) / 2)));
    const ojoX = 62, ojoY = -10;
    const tinta = '#2b1838';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Cachetes
    const cachete = ap.cara === 'malo' ? 'rgba(170,60,200,0.35)' : 'rgba(255,120,140,0.45)';
    ctx.fillStyle = cachete;
    ctx.beginPath(); ctx.ellipse(-ojoX - 28, ojoY + 38, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ojoX + 28, ojoY + 38, 24, 14, 0, 0, Math.PI * 2); ctx.fill();

    if (ap.cara === 'misterio') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 170px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, -10);
      ctx.restore();
      return;
    }
    if (apretado) {
      // Ojitos > <
      ctx.strokeStyle = ap.cara === 'malo' || ap.cara === 'calabazon' ? '#c8102e' : tinta;
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-ojoX - 18, ojoY - 14); ctx.lineTo(-ojoX + 12, ojoY); ctx.lineTo(-ojoX - 18, ojoY + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ojoX + 18, ojoY - 14); ctx.lineTo(ojoX - 12, ojoY); ctx.lineTo(ojoX + 18, ojoY + 14); ctx.stroke();
      // Boca ondulada
      ctx.strokeStyle = tinta; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-26, 40);
      for (let k = 1; k <= 4; k++) ctx.quadraticCurveTo(-26 + k * 13 - 6.5, 40 + (k % 2 ? -9 : 9), -26 + k * 13, 40);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (ap.cara === 'malo' || ap.cara === 'calabazon') {
      const brilla = 0.6 + 0.4 * Math.sin(this.t * 5);
      // Ojos rojos que brillan
      for (const lado of [-1, 1]) {
        ctx.save();
        ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 25 * brilla;
        ctx.fillStyle = ap.cara === 'calabazon' ? '#ffe14d' : '#ff2d3d';
        ctx.beginPath();
        // ojo con la parte de arriba cortada en diagonal (enojado)
        ctx.moveTo(lado * ojoX - 24, ojoY - 6 + (lado < 0 ? -12 : 4));
        ctx.lineTo(lado * ojoX + 24, ojoY - 6 + (lado < 0 ? 4 : -12));
        ctx.quadraticCurveTo(lado * ojoX + 26, ojoY + 30, lado * ojoX, ojoY + 30);
        ctx.quadraticCurveTo(lado * ojoX - 26, ojoY + 30, lado * ojoX - 24, ojoY - 6 + (lado < 0 ? -12 : 4));
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(lado * ojoX - 7, ojoY + 8, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Cejas enojadas
      ctx.strokeStyle = tinta; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-ojoX - 30, ojoY - 34); ctx.lineTo(-ojoX + 26, ojoY - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ojoX + 30, ojoY - 34); ctx.lineTo(ojoX - 26, ojoY - 18); ctx.stroke();
      if (ap.cara === 'calabazon') {
        // Sonrisa de calabaza tallada, con dientes en zigzag
        ctx.fillStyle = '#3a1202';
        ctx.beginPath(); ctx.moveTo(-70, 40); ctx.quadraticCurveTo(0, 105, 70, 40); ctx.quadraticCurveTo(0, 70, -70, 40); ctx.fill();
        ctx.fillStyle = '#ffe14d';
        for (const x of [-30, 10]) { ctx.beginPath(); ctx.moveTo(x, 52); ctx.lineTo(x + 18, 52); ctx.lineTo(x + 9, 68); ctx.fill(); }
      } else {
        // Sonrisita pícara con un colmillito
        ctx.strokeStyle = tinta; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-32, 42); ctx.quadraticCurveTo(0, 62, 32, 36); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = tinta; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(12, 50); ctx.lineTo(22, 47); ctx.lineTo(18, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (ap.cara === 'dormido') {
      // Ojitos cerrados felices ^ ^ y boquita
      ctx.strokeStyle = tinta; ctx.lineWidth = 8;
      for (const lado of [-1, 1]) {
        ctx.beginPath(); ctx.arc(lado * ojoX, ojoY + 10, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-14, 36); ctx.quadraticCurveTo(-7, 46, 0, 38); ctx.quadraticCurveTo(7, 46, 14, 36); ctx.stroke();
    } else {
      // Feliz: ojos grandes brillantes y sonrisa abierta
      for (const lado of [-1, 1]) {
        ctx.fillStyle = tinta;
        ctx.beginPath(); ctx.ellipse(lado * ojoX, ojoY + 6, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(lado * ojoX - 6, ojoY - 2, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(lado * ojoX + 6, ojoY + 14, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7a2238';
      ctx.beginPath(); ctx.moveTo(-22, 36); ctx.quadraticCurveTo(0, 70, 22, 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7d96';
      ctx.beginPath(); ctx.ellipse(0, 52, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Detalles ----------
  dibujarPliegues(ctx, P, cx, cy, A, B) {
    // Los pliegues del bao: líneas suaves que salen del nudito de arriba
    const top = P[0];
    ctx.strokeStyle = 'rgba(180,150,110,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y + 14);
      ctx.quadraticCurveTo(top.x + k * A * 0.12, top.y + B * 0.25, top.x + k * A * 0.2, top.y + B * 0.42);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(200,170,130,0.6)';
    ctx.beginPath(); ctx.arc(top.x, top.y + 16, 9, 0, Math.PI * 2); ctx.fill();
  }

  dibujarGajos(ctx, cx, cy, A, B) {
    ctx.strokeStyle = 'rgba(160,55,0,0.45)'; ctx.lineWidth = 7;
    for (const k of [-0.62, -0.25, 0.25, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(cx + k * A * 0.25, cy - B * 0.95);
      ctx.quadraticCurveTo(cx + k * A * 1.15, cy, cx + k * A * 0.3, cy + B * 0.98);
      ctx.stroke();
    }
  }

  dibujarBaba(ctx, P, cx, cy, A, B) {
    // Baba violeta de Calabazón: un manchón arriba que chorrea
    const top = P[0];
    const t = this.t;
    ctx.fillStyle = '#8b3fd0';
    ctx.strokeStyle = '#4f1a82'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(top.x + 10, top.y + 22, A * 0.3, 26, 0.05, Math.PI, Math.PI * 2);
    const gotas = [[-0.22, 40], [-0.05, 70 + Math.sin(t * 2) * 10], [0.12, 50], [0.26, 34 + Math.sin(t * 1.5 + 1) * 8]];
    let x0 = top.x + 10 - A * 0.3;
    ctx.lineTo(x0, top.y + 22);
    for (const [fx, largo] of gotas) {
      const gx = top.x + 10 + fx * A;
      ctx.lineTo(gx - 12, top.y + 22);
      ctx.quadraticCurveTo(gx - 12, top.y + 22 + largo, gx, top.y + 22 + largo + 8);
      ctx.quadraticCurveTo(gx + 12, top.y + 22 + largo, gx + 12, top.y + 22);
    }
    ctx.lineTo(top.x + 10 + A * 0.3, top.y + 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(top.x - A * 0.1, top.y + 6, 14, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- Detalles de los squishies del Bosque y el Cementerio ----------
  dibujarOrejas(ctx, P, cx, cy) {
    const ap = this.ap;
    for (const i of [4, N_PUNTOS - 4]) {
      const a = P[(i - 3 + N_PUNTOS) % N_PUNTOS], b = P[(i + 3) % N_PUNTOS], m = P[i];
      const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy) || 1;
      const punta = { x: m.x + (dx / d) * 85, y: m.y + (dy / d) * 85 };
      ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(punta.x, punta.y); ctx.lineTo(b.x, b.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ap.extras.includes('tricolor') ? '#ffc2dc' : ap.claro;
      ctx.beginPath(); ctx.moveTo(m.x + (a.x - m.x) * 0.5, m.y + (a.y - m.y) * 0.5); ctx.lineTo(m.x + (dx / d) * 55, m.y + (dy / d) * 55);
      ctx.lineTo(m.x + (b.x - m.x) * 0.5, m.y + (b.y - m.y) * 0.5); ctx.closePath(); ctx.fill();
    }
  }

  dibujarCapa(ctx, P, cx, cy, A, B) {
    // capa de vampiro roja, con cuello alto
    ctx.fillStyle = '#b3123a'; ctx.strokeStyle = '#5c0a1f'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - A * 0.75, cy - B * 0.55); ctx.lineTo(cx - A * 1.05, cy - B * 1.05);
    ctx.lineTo(cx - A * 0.35, cy - B * 0.75); ctx.lineTo(cx + A * 0.35, cy - B * 0.75);
    ctx.lineTo(cx + A * 1.05, cy - B * 1.05); ctx.lineTo(cx + A * 0.75, cy - B * 0.55);
    ctx.quadraticCurveTo(cx + A * 1.35, cy + B * 0.6, cx + A * 1.15, PISO_Y - 4);
    ctx.lineTo(cx - A * 1.15, PISO_Y - 4);
    ctx.quadraticCurveTo(cx - A * 1.35, cy + B * 0.6, cx - A * 0.75, cy - B * 0.55);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  dibujarAlas(ctx, cx, cy, A, B) {
    const aleteo = Math.sin(this.t * 9) * 0.25;
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + lado * A * 0.6, cy - B * 0.1);
      ctx.rotate(lado * aleteo);
      ctx.scale(lado, 1);
      ctx.fillStyle = this.ap.oscuro; ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -40); ctx.quadraticCurveTo(110, -150, 230, -90);
      ctx.quadraticCurveTo(210, -40, 225, 10); ctx.quadraticCurveTo(180, -5, 160, 40);
      ctx.quadraticCurveTo(120, 10, 90, 55); ctx.quadraticCurveTo(60, 20, 20, 50);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(225, -85); ctx.moveTo(10, -30); ctx.lineTo(160, 35); ctx.moveTo(10, -30); ctx.lineTo(90, 50); ctx.stroke();
      ctx.restore();
    }
  }

  dibujarPatas(ctx, cx, cy, A, B) {
    ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const lado of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const mueve = Math.sin(this.t * 7 + k * 1.3 + (lado > 0 ? 1 : 0)) * 8;
        const ang = -0.75 + k * 0.5;                      // las patas se abren en abanico
        const x0 = cx + lado * A * 0.55, y0 = cy - B * 0.15 + k * B * 0.18;
        const rx = x0 + lado * Math.cos(ang) * 105, ry = y0 + Math.sin(ang) * 105 - 55 + mueve;   // rodilla
        const px = rx + lado * Math.cos(ang + 0.8) * 95, py = ry + Math.sin(ang + 0.8) * 95 + 35;  // punta
        ctx.beginPath();
        ctx.moveTo(x0, y0); ctx.lineTo(rx, ry); ctx.lineTo(px, Math.min(py, PISO_Y - 6));
        ctx.stroke();
      }
    }
  }

  dibujarTricolor(ctx, cx, cy, A, B) {
    // manchas de color, como el squishy de Roma (rosa, celeste y verde)
    const [c1, c2] = this.ap.tri;
    ctx.fillStyle = c1; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.ellipse(cx - A * 0.85, cy - B * 0.2, A * 0.55, B * 0.95, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.ellipse(cx + A * 0.55, cy + B * 0.95, A * 0.75, B * 0.45, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  dibujarPuntadas(ctx, cx, cy, A, B) {
    // costura de zombi cruzada
    ctx.strokeStyle = '#1f4a24'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const x0 = cx + A * 0.15, y0 = cy - B * 0.85, x1 = cx + A * 0.75, y1 = cy - B * 0.25;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    for (let k = 1; k < 5; k++) {
      const x = x0 + (x1 - x0) * k / 5, y = y0 + (y1 - y0) * k / 5;
      ctx.beginPath(); ctx.moveTo(x - 16, y + 14); ctx.lineTo(x + 16, y - 14); ctx.stroke();
    }
  }

  dibujarMonito(ctx, P) {
    const top = P[0];
    ctx.save(); ctx.translate(top.x + 40, top.y + 30); ctx.rotate(0.25);
    ctx.fillStyle = '#ff4f9a'; ctx.strokeStyle = '#a3175a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -34); ctx.lineTo(-60, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, -34); ctx.lineTo(60, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  dibujarBigotes(ctx, cx, cy, A) {
    ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const esc = A / 200;
    for (const lado of [-1, 1]) for (const k of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + lado * 70 * esc, cy + 30 * esc + k * 12);
      ctx.lineTo(cx + lado * 150 * esc, cy + 22 * esc + k * 22);
      ctx.stroke();
    }
  }

  // Papelito de caramelo retorcido a los costados
  dibujarEnvoltorio(ctx, cx, cy, A, B) {
    const mov = Math.sin(this.t * 4) * 0.15;
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + lado * A * 0.92, cy - B * 0.05);
      ctx.rotate(lado * mov);
      ctx.fillStyle = this.ap.papel; ctx.strokeStyle = this.ap.linea; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -25); ctx.lineTo(lado * 95, -75); ctx.quadraticCurveTo(lado * 80, 0, lado * 95, 75); ctx.lineTo(0, 25);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lado * 20, -20); ctx.lineTo(lado * 75, -50); ctx.moveTo(lado * 20, 20); ctx.lineTo(lado * 75, 50); ctx.stroke();
      ctx.restore();
    }
  }

  // Rayitas diagonales de caramelo (dentro del cuerpo)
  dibujarRayas(ctx, cx, cy, A, B) {
    ctx.strokeStyle = this.ap.rayas; ctx.lineWidth = 26;
    for (let k = -4; k <= 4; k++) {
      ctx.beginPath(); ctx.moveTo(cx + k * 70 - B, cy - B * 1.3); ctx.lineTo(cx + k * 70 + B, cy + B * 1.3); ctx.stroke();
    }
  }

  dibujarCharco(ctx, A) {
    // charquito derretido alrededor de la base, con gotitas
    const ap = this.ap;
    ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(PISO_X, PISO_Y - 2, A * 1.35, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(PISO_X - A * 0.8, PISO_Y - 8, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- Temporada 2 ----------
  dibujarGlaseado(ctx, cx, cy, A, B) {
    // baño de azúcar arriba, con borde ondulado y chorreaditos
    const ap = this.ap, yb = cy + B * 0.02;
    ctx.fillStyle = ap.glaseado;
    ctx.beginPath(); ctx.moveTo(cx - A * 1.3, cy - B * 1.5); ctx.lineTo(cx + A * 1.3, cy - B * 1.5); ctx.lineTo(cx + A * 1.3, yb);
    const n = 7;
    for (let k = n; k >= 0; k--) {
      const x = cx - A * 1.1 + (k / n) * A * 2.2;
      const largo = [18, 44, 22, 60, 26, 40, 16, 30][k] * (1 + 0.08 * Math.sin(this.t * 2 + k));
      ctx.quadraticCurveTo(x + A * 0.08, yb + largo, x, yb + (k % 2 ? 6 : 0));
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(cx + A * 0.35, cy - B * 0.55, A * 0.2, B * 0.08, 0.3, 0, Math.PI * 2); ctx.fill();
  }

  dibujarGranas(ctx, cx, cy, A, B) {
    const cols = this.ap.granas;
    const lugares = [[-0.6, -0.5, 0.4], [-0.3, -0.75, -0.6], [0.05, -0.6, 1.1], [0.4, -0.7, 0.2], [0.65, -0.35, -0.9], [-0.75, -0.15, 1.4], [0.75, -0.6, 0.8], [-0.1, -0.9, -0.3], [0.25, -0.35, 1.6], [-0.5, -0.85, 0.9]];
    const yAjuste = this.ap.forma === 'cupcake' ? -0.15 : 0;
    lugares.forEach(([fx, fy, ang], k) => {
      ctx.save(); ctx.translate(cx + fx * A, cy + (fy + yAjuste) * B); ctx.rotate(ang);
      ctx.fillStyle = cols[k % cols.length];
      ctx.beginPath(); ctx.roundRect(-14, -5, 28, 10, 5); ctx.fill();
      ctx.restore();
    });
  }

  dibujarPirotin(ctx, cx, cy, A, B) {
    // el papelito del cupcake (abajo), con pliegues
    const y0 = cy + B * 0.3;
    ctx.fillStyle = this.ap.papel;
    ctx.beginPath(); ctx.moveTo(cx - A * 1.2, y0);
    for (let k = 0; k <= 12; k++) { const x = cx - A * 1.2 + (k / 12) * A * 2.4; ctx.lineTo(x, y0 + (k % 2 ? 14 : 0)); }
    ctx.lineTo(cx + A * 1.2, cy + B * 2); ctx.lineTo(cx - A * 1.2, cy + B * 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 6;
    for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(cx + k * A * 0.22, y0 + 18); ctx.lineTo(cx + k * A * 0.18, cy + B * 1.6); ctx.stroke(); }
  }

  dibujarCereza(ctx, P) {
    const top = P[0];
    ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(top.x + 4, top.y - 20); ctx.quadraticCurveTo(top.x + 10, top.y - 70, top.x + 34, top.y - 78); ctx.stroke();
    ctx.fillStyle = this.ap.cereza; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(top.x, top.y - 4, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(top.x - 10, top.y - 16, 8, 0, Math.PI * 2); ctx.fill();
  }

  dibujarChispas(ctx, cx, cy, A, B) {
    ctx.fillStyle = '#5a3216';
    for (const [fx, fy, r] of [[-0.6, -0.55, 17], [0.55, -0.6, 15], [-0.75, 0.25, 14], [0.72, 0.2, 16], [-0.3, 0.75, 13], [0.35, 0.72, 15], [0.0, -0.85, 12], [-0.85, -0.15, 11], [0.85, -0.2, 10]]) {
      ctx.beginPath(); ctx.ellipse(cx + fx * A, cy + fy * B, r, r * 0.8, fx, 0, Math.PI * 2); ctx.fill();
    }
  }

  dibujarGrietas(ctx, cx, cy, A, B) {
    ctx.strokeStyle = 'rgba(40,25,10,0.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - A * 0.9, cy - B * 0.4); ctx.lineTo(cx - A * 0.6, cy - B * 0.3); ctx.lineTo(cx - A * 0.55, cy - B * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + A * 0.95, cy + B * 0.4); ctx.lineTo(cx + A * 0.65, cy + B * 0.45); ctx.lineTo(cx + A * 0.6, cy + B * 0.7); ctx.stroke();
  }

  dibujarOrejitas(ctx, P, cx, cy) {
    const ap = this.ap;
    for (const i of [5, N_PUNTOS - 5]) {
      const m = P[i], dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy) || 1;
      const ox = m.x + (dx / d) * 22, oy = m.y + (dy / d) * 22;
      ctx.save(); ctx.globalAlpha = ap.alpha;
      ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ox, oy, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ap.claro; ctx.beginPath(); ctx.arc(ox, oy, 26, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  dibujarChicle(ctx, P, cx, cy, A, B) {
    // chicle rosa pegado: un manchón arriba, hilitos que cuelgan y una burbuja que se infla
    const top = P[Math.round(N_PUNTOS * 0.07)], t = this.t;
    ctx.fillStyle = '#ff6fb5'; ctx.strokeStyle = '#b8236f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(top.x - 10, top.y + 14, 62, 30, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = '#ff6fb5'; ctx.lineCap = 'round';
    for (const [dx, largo] of [[-30, 70], [10, 95], [36, 55]]) {
      ctx.beginPath(); ctx.moveTo(top.x + dx - 10, top.y + 24);
      ctx.quadraticCurveTo(top.x + dx + Math.sin(t * 2 + dx) * 10, top.y + 24 + largo * 0.6, top.x + dx, top.y + 24 + largo);
      ctx.stroke();
      ctx.fillStyle = '#ff6fb5'; ctx.beginPath(); ctx.arc(top.x + dx, top.y + 24 + largo, 8, 0, Math.PI * 2); ctx.fill();
    }
    // mancha al costado
    const lado = P[Math.round(N_PUNTOS * 0.71)];
    ctx.fillStyle = '#ff6fb5'; ctx.strokeStyle = '#b8236f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(lado.x + 18, lado.y, 26, 40, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // burbuja que se infla y se desinfla
    const r = 26 + (Math.sin(t * 1.6) + 1) * 14;
    const b = P[Math.round(N_PUNTOS * 0.2)];
    ctx.fillStyle = 'rgba(255,140,200,0.75)'; ctx.strokeStyle = '#b8236f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(b.x + r * 0.6, b.y - r * 0.4, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(b.x + r * 0.35, b.y - r * 0.7, r * 0.22, 0, Math.PI * 2); ctx.fill();
  }

  dibujarAletitas(ctx, cx, cy, A, B) {
    const ap = this.ap, mov = Math.sin(this.t * 3) * 0.12;
    for (const lado of [-1, 1]) {
      ctx.save(); ctx.translate(cx + lado * A * 0.9, cy + B * 0.15); ctx.rotate(lado * (0.5 + mov));
      ctx.fillStyle = ap.oscuro; ctx.strokeStyle = ap.linea; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(lado * 20, 30, 34, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  dibujarPatitas(ctx, A) {
    ctx.fillStyle = this.ap.patitas; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5;
    for (const lado of [-1, 1]) { ctx.beginPath(); ctx.ellipse(PISO_X + lado * A * 0.38, PISO_Y - 4, 46, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  }

  dibujarCono(ctx, cx, cy, A, B) {
    // el cucurucho: abajo, con cuadrille de barquillo
    const y0 = cy + B * 0.12;
    ctx.fillStyle = this.ap.cono; ctx.fillRect(cx - A * 1.3, y0, A * 2.6, B * 2);
    ctx.strokeStyle = 'rgba(120,70,20,0.45)'; ctx.lineWidth = 6;
    for (let k = -8; k <= 8; k++) {
      ctx.beginPath(); ctx.moveTo(cx + k * 50, y0); ctx.lineTo(cx + k * 50 + 300, y0 + 300); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + k * 50, y0); ctx.lineTo(cx + k * 50 - 300, y0 + 300); ctx.stroke();
    }
  }

  dibujarChorreado(ctx, cx, cy, A, B) {
    // el helado que chorrea sobre el cucurucho
    const y0 = cy + B * 0.1;
    ctx.fillStyle = this.ap.chorreado;
    ctx.beginPath(); ctx.moveTo(cx - A * 1.2, y0 - 30);
    const gotas = [[-0.8, 30], [-0.5, 60], [-0.2, 26], [0.15, 72], [0.45, 34], [0.75, 52]];
    for (const [fx, l] of gotas) { const x = cx + fx * A; ctx.lineTo(x - 22, y0); ctx.quadraticCurveTo(x - 22, y0 + l, x, y0 + l + 8 + Math.sin(this.t * 2 + fx * 5) * 4); ctx.quadraticCurveTo(x + 22, y0 + l, x + 22, y0); }
    ctx.lineTo(cx + A * 1.2, y0 - 30); ctx.closePath(); ctx.fill();
  }

  dibujarBufanda(ctx, cx, cy, A, B) {
    const ap = this.ap, y = ap.forma === 'munieco' ? cy - B * 0.02 : cy - B * 0.25;
    const ancho = ap.forma === 'munieco' ? A * 0.84 : A * 0.86;
    ctx.fillStyle = ap.bufanda; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(cx - ancho, y - 22, ancho * 2, 44, 20); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(cx + ancho * 0.45, y + 10); ctx.rotate(0.15 + Math.sin(this.t * 2) * 0.05);
    ctx.beginPath(); ctx.roundRect(-20, 0, 40, 110, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (const yy of [30, 60, 90]) ctx.fillRect(-20, yy, 40, 8);
    ctx.restore();
  }

  dibujarGorrito(ctx, P) {
    const top = P[0], c = this.ap.gorrito, inc = (this.sx - this.sy) * 0.5;
    ctx.save(); ctx.translate(top.x, top.y + 30); ctx.rotate(inc + 0.1);
    ctx.fillStyle = c; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-85, 0); ctx.quadraticCurveTo(-70, -95, 0, -100); ctx.quadraticCurveTo(70, -95, 85, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.roundRect(-95, -18, 190, 34, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -105, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  dibujarTentaculos(ctx, cx, A) {
    // 6 tentáculos que se mueven, por delante de la parte de abajo del pulpo
    const ap = this.ap, t = this.t;
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const x0 = cx - A * 0.7 + k * A * 0.28, lado = k < 3 ? -1 : 1, onda = Math.sin(t * 3 + k) * 12;
      const x1 = x0 + lado * (30 + (k % 3 === (lado < 0 ? 0 : 2) ? 40 : 0)) + onda;
      for (const [w, c] of [[40, ap.linea], [30, ap.oscuro]]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(x0, PISO_Y - 55); ctx.quadraticCurveTo(x0 + onda, PISO_Y - 20, x1, PISO_Y - 8); ctx.stroke();
      }
      ctx.fillStyle = ap.claro; ctx.beginPath(); ctx.arc(x1, PISO_Y - 10, 6, 0, Math.PI * 2); ctx.fill();
    }
  }

  dibujarColita(ctx, cx, cy, A, B) {
    const ap = this.ap, mov = Math.sin(this.t * 2.5) * 0.15;
    ctx.save(); ctx.translate(cx + A * 0.92, cy + B * 0.1); ctx.rotate(-0.5 + mov);
    ctx.fillStyle = ap.base; ctx.strokeStyle = ap.linea; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 20); ctx.quadraticCurveTo(40, -10, 70, -70); ctx.quadraticCurveTo(80, -20, 60, 0); ctx.quadraticCurveTo(110, 0, 130, -30); ctx.quadraticCurveTo(110, 40, 20, 50); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }

  dibujarChorro(ctx, P) {
    const top = P[0], t = this.t;
    ctx.fillStyle = 'rgba(160,220,255,0.9)';
    for (const [dx, dy, r] of [[0, -40, 16], [-24, -80, 14], [22, -84, 14], [-44, -116, 12], [42, -120, 12], [0, -100, 12]]) {
      ctx.beginPath(); ctx.arc(top.x + dx * (1 + 0.1 * Math.sin(t * 4)), top.y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  dibujarBranquias(ctx, cx, cy, A, B) {
    // las "plumitas" a los costados de la cabeza del ajolote
    const ap = this.ap, mov = Math.sin(this.t * 2.5) * 0.08;
    for (const lado of [-1, 1]) for (let k = 0; k < 3; k++) {
      ctx.save(); ctx.translate(cx + lado * A * 0.88, cy - B * 0.35 + k * B * 0.3);
      ctx.rotate(lado * (-0.6 + k * 0.6 + mov));
      ctx.fillStyle = ap.branquias; ctx.strokeStyle = ap.linea; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(lado * 52, 0, 56, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  dibujarTiras(ctx, cx, cy, A, B) {
    // tentáculos finitos de la medusa, ondulando por delante de la parte de abajo
    const ap = this.ap, t = this.t;
    ctx.strokeStyle = ap.tiras; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let k = 0; k < 5; k++) {
      const x0 = cx - A * 0.56 + k * A * 0.28;
      ctx.beginPath(); ctx.moveTo(x0, PISO_Y - 25);
      for (let s = 1; s <= 5; s++) ctx.lineTo(x0 + Math.sin(t * 3 + k + s) * 12, PISO_Y - 25 + s * 14);
      ctx.stroke();
    }
  }

  dibujarMelena(ctx, P, cx, cy, A, B) {
    // melena de colores del unicornio (atrás, de un costado y arriba)
    const cols = this.ap.melena, mov = Math.sin(this.t * 2) * 6;
    cols.forEach((c, k) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(cx - A * 0.55 - k * 22 + mov, cy - B * 0.55 + k * 55, 60, 46, -0.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.ellipse(cx - A * 0.15, cy - B * 0.95, 70, 40, -0.2, 0, Math.PI * 2); ctx.fill();
  }

  dibujarCuerno(ctx, P) {
    const top = P[0], c = this.ap.cuerno;
    ctx.save(); ctx.translate(top.x + 10, top.y + 26); ctx.rotate(0.15);
    ctx.fillStyle = c; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(0, -120); ctx.lineTo(32, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5;
    for (const y of [-25, -55, -85]) { ctx.beginPath(); ctx.moveTo(-24 * (1 + y / 120), y + 6); ctx.lineTo(24 * (1 + y / 120), y - 6); ctx.stroke(); }
    ctx.restore();
  }

  dibujarCorona(ctx, P) {
    const top = P[0], inc = (this.sx - this.sy) * 0.5;
    ctx.save(); ctx.translate(top.x, top.y + 18); ctx.rotate(inc - 0.08);
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#a07800'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-90, -70); ctx.lineTo(-45, -35); ctx.lineTo(0, -90); ctx.lineTo(45, -35); ctx.lineTo(90, -70); ctx.lineTo(80, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (const [x, y, c] of [[-90, -70, '#7fd3ee'], [0, -90, '#ff2d55'], [90, -70, '#9be58a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#ff6fb5'; ctx.beginPath(); ctx.arc(0, -22, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  dibujarCabito(ctx, P) {
    const top = P[0];
    ctx.fillStyle = '#5c8f2a'; ctx.strokeStyle = '#2f4f12'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(top.x - 16, top.y + 14); ctx.lineTo(top.x - 10, top.y - 40);
    ctx.quadraticCurveTo(top.x + 10, top.y - 58, top.x + 26, top.y - 46);
    ctx.lineTo(top.x + 16, top.y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  dibujarSombrero(ctx, P) {
    // Sombrero de bruja, un poco torcido y que se mueve con el cuerpo
    const top = P[0];
    const inc = (this.sx - this.sy) * 0.6 + Math.sin(this.t * 1.7) * 0.05;
    ctx.save();
    ctx.translate(top.x - 6, top.y + 4);
    ctx.rotate(-0.18 + inc);
    ctx.fillStyle = '#5a2d91'; ctx.strokeStyle = '#2a0f4f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-90, -6); ctx.quadraticCurveTo(-40, -120, 10, -190);
    ctx.quadraticCurveTo(40, -230, 95, -200);
    ctx.quadraticCurveTo(50, -190, 40, -120); ctx.quadraticCurveTo(60, -50, 90, -6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8ad8';
    ctx.beginPath(); ctx.moveTo(-84, -14); ctx.lineTo(86, -14); ctx.lineTo(80, -44); ctx.lineTo(-74, -44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#a07800'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.rect(-18, -46, 34, 34); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  dibujarRulito(ctx, P) {
    const top = P[0];
    ctx.fillStyle = '#fff3b0'; ctx.strokeStyle = '#d6a91c'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(top.x - 40, top.y + 10);
    ctx.quadraticCurveTo(top.x - 30, top.y - 40, top.x + 10, top.y - 34);
    ctx.quadraticCurveTo(top.x + 40, top.y - 26, top.x + 22, top.y - 6);
    ctx.quadraticCurveTo(top.x + 6, top.y + 6, top.x - 2, top.y - 12);
    ctx.quadraticCurveTo(top.x + 30, top.y + 16, top.x + 40, top.y + 10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  destruir() {
    if (this.destruido) return;
    this.destruido = true;
    this.escena.input.off('pointermove', this._mover);
    this.escena.input.off('pointerup', this._fin);
    this.escena.input.off('pointerupoutside', this._fin);
    this.escena.events.off('update', this._update);
    this.img.destroy();
    this.escena.textures.remove(this.clave);
  }
}

// Origen (punto de apoyo) de las imágenes de squishy, para que la foto y el squishy vivo coincidan
const ORIGEN_SQUISHY = [PISO_X / TAM_W, PISO_Y / TAM_H];

// Foto fija de un squishy (para el mapa y el estante: no gasta batería)
function fotoSquishy(escena, apariencia) {
  const clave = 'foto_' + apariencia;
  if (escena.textures.exists(clave)) return clave;
  const s = new Squishy(escena, -3000, -3000, apariencia, 1);
  s.dibujar();
  const c = document.createElement('canvas');
  c.width = TAM_W; c.height = TAM_H;
  c.getContext('2d').drawImage(s.tex.getSourceImage(), 0, 0);
  escena.textures.addCanvas(clave, c);
  s.destruir();
  return clave;
}
