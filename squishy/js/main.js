// =====================================================================
// ARRANQUE: crea el juego en vertical. El tamaño base es 1080 x 1920
// y se estira a lo alto si el celular es más largo (modo EXPAND).
// =====================================================================
// Número de versión que se ve abajo en la pantalla de título (igual que VERSION en sw.js)
const VERSION_JUEGO = 5;

Guardado.cargar();

function arrancar() {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'juego',
    width: 1080,
    height: 1920,
    backgroundColor: COLORES.noche1,
    scale: { mode: Phaser.Scale.EXPAND, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 5 },  // varios dedos a la vez (para el jefe final)
    scene: [EscenaCarga, EscenaTitulo, EscenaMapa, EscenaBusqueda, EscenaEstante, EscenaBao, EscenaDumpling, EscenaManteca],
  });
  window.game = game;
}

// Esperar a que la tipografía esté lista para que los textos no salgan con otra letra
const fuentes = document.fonts ? Promise.all([
  document.fonts.load('700 64px Fredoka'), document.fonts.load('600 64px Fredoka'),
]) : Promise.resolve();
Promise.race([fuentes, new Promise((r) => setTimeout(r, 2500))]).then(arrancar);
