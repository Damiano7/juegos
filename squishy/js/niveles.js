// =====================================================================
// NIVELES: el orden del camino en el mapa.
// listo: true = ya se puede jugar. Los demás aparecen como "¿?" (próximamente).
// Zonas del mapa, de abajo hacia arriba.
const ZONAS_MAPA = ['pueblo', 'bosque', 'cementerio', 'castillo', 'dulce', 'polo', 'mar', 'nubes'];
// =====================================================================
const NIVELES = [
  { id: 'bao', nombre: 'Bao Fantasma', zona: 'pueblo', escena: 'bao', mala: 'bao_halloween', buena: 'bao_normal', listo: true },
  { id: 'dumpling', nombre: 'Dumpling Momia', zona: 'pueblo', escena: 'dumpling', mala: 'dumpling_halloween', buena: 'dumpling_normal', listo: true },
  { id: 'manteca', nombre: 'Manteca Derretida', zona: 'pueblo', escena: 'manteca', mala: 'manteca_halloween', buena: 'manteca_normal', listo: true },
  { id: 'gatito', nombre: 'Gatito Vampiro', zona: 'bosque', escena: 'gatito', mala: 'gatito_halloween', buena: 'gatito_normal', listo: true },
  { id: 'murcielago', nombre: 'Murciélago Squish', zona: 'bosque', escena: 'murcielago', mala: 'murcielago_halloween', buena: 'murcielago_normal', listo: true },
  { id: 'gelatina', nombre: 'Gelatina Zombi', zona: 'cementerio', escena: 'gelatina', mala: 'gelatina_halloween', buena: 'gelatina_normal', listo: true },
  { id: 'arana', nombre: 'Arañita Blandita', zona: 'cementerio', escena: 'arana', mala: 'arana_halloween', buena: 'arana_normal', listo: true },
  { id: 'caramelo', nombre: 'Fantasmita de Caramelo', zona: 'castillo', escena: 'caramelo', mala: 'caramelo_halloween', buena: 'caramelo_normal', listo: true },
  { id: 'calabazon', nombre: 'Calabazón', zona: 'castillo', escena: 'jefe', mala: 'calabazon', buena: 'calabazon_bueno', listo: true, jefe: true },
  // ---------- Temporada 2: la Reina Chicle ----------
  { id: 'dona', nombre: 'Dona Pegajosa', zona: 'dulce', escena: 'dona', mala: 'dona_chicle', buena: 'dona_normal', listo: true },
  { id: 'cupcake', nombre: 'Cupcake', zona: 'dulce', escena: 'cupcake', mala: 'cupcake_chicle', buena: 'cupcake_normal', listo: true },
  { id: 'malvavisco', nombre: 'Malvavisco', zona: 'dulce', escena: 'malvavisco', mala: 'malvavisco_chicle', buena: 'malvavisco_normal', listo: true },
  { id: 'osito', nombre: 'Osito de Gomita', zona: 'dulce', escena: 'osito', mala: 'osito_chicle', buena: 'osito_normal', listo: true },
  { id: 'galletita', nombre: 'Galletita', zona: 'dulce', escena: 'galletita', mala: 'galletita_chicle', buena: 'galletita_normal', listo: true },
  { id: 'pinguino', nombre: 'Pingüino', zona: 'polo', escena: 'pinguino', mala: 'pinguino_chicle', buena: 'pinguino_normal', listo: true },
  { id: 'helado', nombre: 'Helado', zona: 'polo', escena: 'helado', mala: 'helado_chicle', buena: 'helado_normal', listo: true },
  { id: 'foca', nombre: 'Foquita', zona: 'polo', escena: 'foca', mala: 'foca_chicle', buena: 'foca_normal', listo: true },
  { id: 'nieve', nombre: 'Muñequito de Nieve', zona: 'polo', escena: 'nieve', mala: 'nieve_chicle', buena: 'nieve_normal', listo: true },
  { id: 'oso', nombre: 'Oso Polar', zona: 'polo', escena: 'oso', mala: 'oso_chicle', buena: 'oso_normal', listo: true },
  { id: 'pulpo', nombre: 'Pulpo', zona: 'mar', escena: 'pulpo', mala: 'pulpo_chicle', buena: 'pulpo_normal', listo: true },
  { id: 'ballena', nombre: 'Ballena', zona: 'mar', escena: 'ballena', mala: 'ballena_chicle', buena: 'ballena_normal', listo: true },
  { id: 'estrellamar', nombre: 'Estrella de Mar', zona: 'mar', escena: 'estrellamar', mala: 'estrellamar_chicle', buena: 'estrellamar_normal', listo: true },
  { id: 'ajolote', nombre: 'Ajolote', zona: 'mar', escena: 'ajolote', mala: 'ajolote_chicle', buena: 'ajolote_normal', listo: true },
  { id: 'medusa', nombre: 'Medusa', zona: 'mar', escena: 'medusa', mala: 'medusa_chicle', buena: 'medusa_normal', listo: true },
  { id: 'nube', nombre: 'Nubecita', zona: 'nubes', escena: 'nube', mala: 'nube_chicle', buena: 'nube_normal', listo: true },
  { id: 'unicornio', nombre: 'Unicornio', zona: 'nubes', escena: 'unicornio', mala: 'unicornio_chicle', buena: 'unicornio_normal', listo: true },
  { id: 'estrellita', nombre: 'Estrellita', zona: 'nubes', escena: 'estrellita', mala: 'estrellita_chicle', buena: 'estrellita_normal', listo: true },
  { id: 'arcoiris', nombre: 'Arcoíris', zona: 'nubes', escena: 'arcoiris', mala: 'arcoiris_chicle', buena: 'arcoiris_normal', listo: true },
  { id: 'reina', nombre: 'Reina Chicle', zona: 'nubes', escena: 'reina', mala: 'reina', buena: 'reina_buena', listo: true, jefe: true },
];
const PRIMERO_T2 = 9;   // índice del primer nivel de la Temporada 2

function nivelPorId(id) { return NIVELES.find((n) => n.id === id); }

// Hasta dónde llegó Roma: el primer nivel que todavía no rescató
function indiceDisponible() {
  let i = 0;
  while (i < NIVELES.length && Guardado.estaRescatado(NIVELES[i].id)) i++;
  return i;
}
