// =====================================================================
// ARRANQUE: crea el juego en vertical. El tamaño base es 1080 x 1920
// y se estira a lo alto si el celular es más largo (modo EXPAND).
// =====================================================================
// Número de versión que se ve abajo en la pantalla de título (igual que VERSION en sw.js)
const VERSION_JUEGO = 6;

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

  // Si la pantalla cambia de tamaño (pantalla completa, barra del navegador que aparece o
  // desaparece), se vuelve a armar la pantalla actual para que no quede mal proporcionada.
  let espera = null;
  game.scale.on('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      for (const s of game.scene.getScenes(true)) {
        const t = s.ultimoTam;
        if (!t || s._saliendo) continue;
        if (Math.abs(t.w - game.scale.width) < 4 && Math.abs(t.h - game.scale.height) < 4) continue;
        s.scene.restart(s.sys.settings.data);
      }
    }, 250);
  });
}

// Espera a que el tamaño de la pantalla se quede quieto (al abrir, el celular lo acomoda)
function pantallaQuieta() {
  return new Promise((listo) => {
    let ultimo = innerWidth + 'x' + innerHeight, iguales = 0;
    const iv = setInterval(() => {
      const ahora = innerWidth + 'x' + innerHeight;
      if (ahora === ultimo) { if (++iguales >= 3) { clearInterval(iv); listo(); } } else { iguales = 0; ultimo = ahora; }
    }, 100);
    setTimeout(() => { clearInterval(iv); listo(); }, 1500);
  });
}

// Esperar a que la tipografía esté lista para que los textos no salgan con otra letra
const fuentes = document.fonts ? Promise.all([
  document.fonts.load('700 64px Fredoka'), document.fonts.load('600 64px Fredoka'),
]) : Promise.resolve();
Promise.all([Promise.race([fuentes, new Promise((r) => setTimeout(r, 2500))]), pantallaQuieta()]).then(arrancar);
