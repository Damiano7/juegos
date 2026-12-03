// =====================================================================
// GUARDADO: el progreso queda en el celular (aunque se cierre el juego).
// =====================================================================
const CLAVE_GUARDADO = 'roma-squishies-v1';

const Guardado = {
  datos: { rescatados: [], estrellas: {}, sonido: true, vibracion: true },

  cargar() {
    try {
      const txt = localStorage.getItem(CLAVE_GUARDADO);
      if (txt) Object.assign(this.datos, JSON.parse(txt));
    } catch (e) { /* si el navegador no deja guardar, se juega igual */ }
    Sonido.activo = this.datos.sonido;
    Vibrar.activo = this.datos.vibracion;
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

  borrarTodo() { this.datos.rescatados = []; this.datos.estrellas = {}; this.guardar(); },
};
