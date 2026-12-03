// =====================================================================
// NIVELES: el orden del camino en el mapa.
// listo: true = ya se puede jugar. Los demás aparecen como "¿?" (próximamente).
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
];

function nivelPorId(id) { return NIVELES.find((n) => n.id === id); }

// Hasta dónde llegó Roma: el primer nivel que todavía no rescató
function indiceDisponible() {
  let i = 0;
  while (i < NIVELES.length && Guardado.estaRescatado(NIVELES[i].id)) i++;
  return i;
}
