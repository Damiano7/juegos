// =====================================================================
// GUARDADO: el progreso queda en el celular (aunque se cierre el juego).
// =====================================================================
const CLAVE_GUARDADO = 'roma-squishies-v1';

const Guardado = {
  datos: { rescatados: [], estrellas: {}, sonido: true, vibracion: true, musica: true, dificultad: 'normal', vioHistoria: false, vioHistoria2: false },

  cargar() {
    try {
      const txt = localStorage.getItem(CLAVE_GUARDADO);
      if (txt) Object.assign(this.datos, JSON.parse(txt));
    } catch (e) { /* si el navegador no deja guardar, se juega igual */ }
    Sonido.activo = this.datos.sonido;
    Vibrar.activo = this.datos.vibracion;
    Musica.activo = this.datos.musica;
    return this.datos;
  },

  guardar() {
    try { localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.datos)); } catch (e) { /* nada */ }
  },

  rescatar(id, estrellas = 3) {
    if (!this.datos.rescatados.includes(id)) this.datos.rescatados.push(id);
    this.datos.estrellas[id] = Math.max(this.datos.estrellas[id] || 0, estrellas);
    this.guardar();
  },

  estaRescatado(id) { return this.datos.rescatados.includes(id); },

  cambiarSonido() { this.datos.sonido = Sonido.activo = !this.datos.sonido; this.guardar(); return this.datos.sonido; },

  cambiar(clave, valor) { this.datos[clave] = valor; this.guardar(); },

  borrarTodo() { this.datos.rescatados = []; this.datos.estrellas = {}; this.datos.vioHistoria = false; this.datos.vioHistoria2 = false; this.guardar(); },
};

// ---------- Dificultad ----------
// tiempo: multiplica los tiempos que tiene Roma (más = más fácil)
// vel: multiplica la velocidad de lo que se mueve (menos = más fácil)
const DIFICULTADES = {
  facil: { nombre: 'Fácil', tiempo: 1.3, vel: 0.78 },
  normal: { nombre: 'Normal', tiempo: 1, vel: 1 },
  dificil: { nombre: 'Difícil', tiempo: 0.82, vel: 1.2 },
};
function dif() { return DIFICULTADES[Guardado.datos.dificultad] || DIFICULTADES.normal; }
