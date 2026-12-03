// =====================================================================
// NIVELES: el orden del camino en el mapa.
// listo: true = ya se puede jugar. Los demás aparecen como "¿?" (próximamente).
// =====================================================================
const NIVELES = [
  { id: 'bao', nombre: 'Bao Fantasma', zona: 'pueblo', escena: 'bao', mala: 'bao_halloween', buena: 'bao_normal', listo: true },
  { id: 'dumpling', nombre: 'Dumpling Momia', zona: 'pueblo', escena: 'dumpling', mala: 'dumpling_halloween', buena: 'dumpling_normal', listo: true },
  { id: 'manteca', nombre: 'Manteca Derretida', zona: 'pueblo', escena: 'manteca', mala: 'manteca_halloween', buena: 'manteca_normal', listo: true },
  { id: 'gatito', nombre: 'Gatito Vampiro', zona: 'bosque', listo: false },
  { id: 'murcielago', nombre: 'Murciélago Squish', zona: 'bosque', listo: false },
  { id: 'gelatina', nombre: 'Gelatina Zombi', zona: 'cementerio', listo: false },
  { id: 'arana', nombre: 'Arañita Blandita', zona: 'cementerio', listo: false },
  { id: 'caramelo', nombre: 'Fantasmita de Caramelo', zona: 'castillo', listo: false },
  { id: 'calabazon', nombre: 'Calabazón', zona: 'castillo', listo: false, jefe: true },
];

function nivelPorId(id) { return NIVELES.find((n) => n.id === id); }

// Hasta dónde llegó Roma: el primer nivel que todavía no rescató
function indiceDisponible() {
  let i = 0;
  while (i < NIVELES.length && Guardado.estaRescatado(NIVELES[i].id)) i++;
  return i;
}
