# Guía para Gemini: fondos de "Roma y los Squishies"

## Qué es este proyecto
Un juego para celular (Android, en vertical) para Roma, una nena de 8 años. Un squishy malvado de Halloween,
**Calabazón**, embrujó a los squishies del pueblo; Roma los rescata uno por uno con minijuegos táctiles.
Todo es tierno, nada da miedo.

- El juego está en esta carpeta (`squishy/`), hecho con Phaser (JavaScript).
- Cómo se ve hoy: mirá las capturas en `arte/referencias/` (título, mapa, linterna, los 3 niveles, el estante y las poses de Roma).
- Los personajes (Roma, los squishies, botones, textos) los dibuja el juego por código, **encima** del fondo.

## Qué hay que hacer
10 imágenes de **fondo** (y 10 más para las Fases 2 y 3, al final) (solo escenario, sin personajes), una por pantalla.
Guardar cada una en **`squishy/arte/fondos/<nombre>.jpg`** con el nombre exacto de la lista.
El juego las detecta solo: si el archivo está, lo usa; si no, usa el fondo dibujado por código.

### Reglas para TODAS
- Formato **vertical 9:16, 1080 x 1920 px**, JPG de buena calidad (idealmente menos de 400 KB cada una).
- Estilo **kawaii**, ilustración vectorial plana con sombras suaves y formas redondeadas, como un juego casual para chicos.
- Noche de Halloween **tierna y mágica**, que no dé miedo.
- Colores del juego: violetas profundos (#1a0b3a a #7a2f8f) y lilas, acentos naranja calabaza (#ff8a1e),
  amarillo cálido (#ffe14d) en luces y ventanas, toques de rosa (#ff7eb6).
- **Sin** personajes, personas, animales, caras en objetos, texto, letras, logos ni marcos.
- Respetar la zona **despejada** de cada pedido: ahí el juego pone personajes y botones.
- No poner nada importante pegado a los bordes: según el celular, el juego recorta un poco arriba o a los costados.
  Los ~200 px de arriba suelen tener botones (casita y sonido).
- Las 10 tienen que verse del **mismo estilo**, como un solo juego.

### Estilo base (pegar antes de cada pedido)
```
Ilustración de FONDO para un videojuego infantil de celular, formato VERTICAL 9:16 (1080 x 1920 píxeles).
Estilo kawaii, ilustración vectorial plana con sombras suaves, formas redondeadas y bordes suaves, como un juego casual para chicos de 8 años.
Ambiente: noche de Halloween tierna y mágica, que NO dé miedo.
Colores: violetas profundos (#1a0b3a a #7a2f8f) y lilas, con acentos naranja calabaza (#ff8a1e), amarillo cálido (#ffe14d) en luces y ventanas, y toques de rosa (#ff7eb6).
Muy importante: SIN personajes, SIN personas, SIN animales, SIN caras en los objetos, SIN texto, SIN letras, SIN logos y SIN marco. Es solo el escenario vacío: los personajes se agregan después encima.
No poner nada importante pegado a los bordes: el juego puede recortar un poco arriba o a los costados.
```

## Las 10 imágenes

| Archivo | Pantalla | Referencia actual |
|---|---|---|
| `titulo.jpg` | Pantalla de inicio | `referencias/titulo.png` |
| `mapa_pueblo.jpg` | Mapa, zona de abajo | `referencias/mapa.png` |
| `mapa_bosque.jpg` | Mapa, 2da zona | `referencias/mapa.png` |
| `mapa_cementerio.jpg` | Mapa, 3ra zona | `referencias/mapa.png` |
| `mapa_castillo.jpg` | Mapa, zona de arriba | `referencias/mapa.png` |
| `busqueda_pueblo.jpg` | Búsqueda con linterna | `referencias/busqueda_linterna.png` |
| `nivel_bao.jpg` | Nivel 1 | `referencias/nivel1_bao.png` |
| `nivel_dumpling.jpg` | Nivel 2 | `referencias/nivel2_dumpling.png` |
| `nivel_manteca.jpg` | Nivel 3 | `referencias/nivel3_manteca.png` |
| `estante.jpg` | Cuarto de Roma | `referencias/estante.png` |

Las 4 del mapa se apilan una arriba de la otra (pueblo abajo, castillo arriba), cada una de 1080 x 1920.
Para que no se note el corte, sus bordes de empalme se funden en un violeta oscuro liso **#24104a**.

### titulo
```
Colinas suaves de noche con un pueblito lejano de casitas con ventanas encendidas, una luna grande y brillante arriba a la derecha, muchas estrellitas y calabacitas en el pasto de abajo.
Despejado: el tercio de arriba (ahí va el título del juego) y el centro-abajo (ahí van los personajes y el botón).
```

### mapa_pueblo
```
Vista desde arriba en perspectiva suave de un pueblito tierno de noche: casitas con techos puntiagudos y ventanas amarillas a los costados, faroles, cercas bajitas, calabazas y arbustos redondos.
Despejado: toda la franja del centro, de arriba a abajo (ahí el juego dibuja el camino).
Empalme: la parte de arriba de la imagen (unos 150 píxeles) se funde en un violeta oscuro liso #24104a, sin dibujos.
```

### mapa_bosque
```
Vista desde arriba en perspectiva suave de un bosque tierno de noche: pinos redondeados a los costados, hongos que brillan, lucecitas de luciérnagas, piedritas y pasto violeta.
Despejado: toda la franja del centro, de arriba a abajo.
Empalme: la parte de arriba y la de abajo de la imagen (unos 150 píxeles cada una) se funden en un violeta oscuro liso #24104a, sin dibujos.
```

### mapa_cementerio
```
Vista desde arriba en perspectiva suave de un cementerio tierno y nada aterrador: lápidas redondeadas con florcitas, rejas bajitas, faroles con velitas, niebla suave lila en el piso.
Despejado: toda la franja del centro, de arriba a abajo.
Empalme: la parte de arriba y la de abajo de la imagen (unos 150 píxeles cada una) se funden en un violeta oscuro liso #24104a, sin dibujos.
```

### mapa_castillo
```
Un castillo de cuento violeta oscuro con torres puntiagudas, ventanas naranjas encendidas, banderines y detalles de calabaza, arriba al centro de la imagen, sobre una colina; cielo con luna, estrellas y nubes suaves.
Despejado: la mitad de abajo, sobre todo el centro.
Empalme: la parte de abajo de la imagen (unos 150 píxeles) se funde en un violeta oscuro liso #24104a, sin dibujos.
```

### busqueda_pueblo
```
Una calle del pueblito vista de frente, a la altura de los ojos: en la mitad de arriba, fachadas de casitas con ventanas apagadas y el cielo con luna; en la mitad de abajo, una vereda ancha de baldosas.
Despejado: toda la mitad de abajo (la vereda) tiene que quedar lisa y vacía, porque ahí el juego pone arbustos, un buzón, un tacho, una caja y una calabaza.
```

### nivel_bao
```
La plaza del pueblito de noche: una fuente redonda al fondo, bancos, guirnaldas de lucecitas colgando entre faroles y canteros con flores.
Despejado: el centro de la imagen (ahí va el squishy) y una franja angosta del lado derecho (ahí va una barra del juego).
```

### nivel_dumpling
```
El porche de madera de una casa antigua y tierna de noche: telarañas suaves en las esquinas, frascos, cajas, una mecedora y faroles con luz cálida.
Despejado: el centro de la imagen (ahí va el squishy).
```

### nivel_manteca
```
Una cocina tierna de noche: alacenas, una tostadora, frascos de mermelada, una ventana con la luna y una mesada de madera abajo.
Despejado: el centro y el centro-abajo de la imagen (ahí van el squishy y una tostada grande).
```

### estante
```
El cuarto de una nena de noche: pared lila con papel tapiz de estrellitas, una ventana con la luna arriba a la derecha, lucecitas colgando, una alfombra redonda y una cama en una esquina; piso de madera abajo.
Despejado: la pared del centro (desde arriba del todo hasta casi el piso) tiene que quedar lisa, porque ahí el juego pone tres estantes con los squishies. Sin estantes en la imagen.
```

## Fondos nuevos (Fase 2: Bosque y Cementerio)
Mismas reglas y mismo Estilo base. Archivos: `busqueda_bosque.jpg`, `busqueda_cementerio.jpg`,
`nivel_gatito.jpg`, `nivel_murcielago.jpg`, `nivel_gelatina.jpg`, `nivel_arana.jpg`.

### busqueda_bosque
```
Un claro del bosque de noche visto de frente, a la altura de los ojos: en la mitad de arriba, pinos redondeados y el cielo con luna; en la mitad de abajo, pasto violeta oscuro.
Despejado: toda la mitad de abajo tiene que quedar lisa y vacía, porque ahí el juego pone un árbol hueco, un hongo, un tronco, una piedra y un arbusto.
```

### busqueda_cementerio
```
Un cementerio tierno de noche visto de frente, a la altura de los ojos: en la mitad de arriba, una reja baja, árboles secos lejanos y el cielo con luna; en la mitad de abajo, pasto gris lila con niebla suave.
Despejado: toda la mitad de abajo tiene que quedar lisa y vacía, porque ahí el juego pone una cripta, lápidas, un árbol seco y una calabaza.
```

### nivel_gatito
```
Un rincón del bosque de noche con un tronco caído, hongos que brillan y luciérnagas; al fondo, pinos redondeados.
Despejado: el centro (ahí va el gatito) y la franja de abajo del centro (ahí van cuatro almohadones de colores).
```

### nivel_murcielago
```
El cielo del bosque de noche desde un claro: luna grande, nubes suaves, copas de pinos solo en los bordes de abajo y de los costados.
Despejado: casi toda la imagen (el murciélago vuela por todos lados), sobre todo del medio para arriba.
```

### nivel_gelatina
```
El cementerio tierno de noche con niebla lila, faroles con velitas y florcitas; al fondo, una reja baja y árboles secos.
Despejado: toda la parte del medio y de abajo (ahí el juego pone nueve tumbas con agujeros).
```

### nivel_arana
```
La esquina de una cripta antigua y tierna de noche, con columnas a los costados, velitas y florcitas; al fondo, la luna.
Despejado: casi toda la imagen, sobre todo el centro (ahí el juego dibuja una telaraña grande con capullos).
```

## Fondos nuevos (Fase 3: Castillo y final)
Mismas reglas y mismo Estilo base. Archivos: `busqueda_castillo.jpg`, `nivel_caramelo.jpg`, `nivel_calabazon.jpg`, `final.jpg`.

### busqueda_castillo
```
El salón de un castillo tierno de noche visto de frente: en la mitad de arriba, una pared de piedra violeta con dos ventanas en arco (se ve la luna) y antorchas con luz cálida; en la mitad de abajo, un piso a cuadros violeta con una alfombra roja en el centro.
Despejado: toda la mitad de abajo tiene que quedar lisa, porque ahí el juego pone una cortina, un caldero, un cofre, un barril y una calabaza.
```

### nivel_caramelo
```
Una torre del castillo de noche, con un gran ventanal de vitrales de colores pastel, guirnaldas de caramelos y velitas; piso de piedra abajo.
Despejado: la mitad de arriba (ahí vuela el fantasmita) y el centro-abajo (ahí va una gomera).
```

### nivel_calabazon
```
El salón del trono de Calabazón: un trono gigante con forma de calabaza al fondo, banderines violetas y naranjas, antorchas y un gran ventanal con la luna. Tiene que verse épico pero tierno, para la pelea final.
Despejado: casi toda la imagen, sobre todo el centro (ahí está Calabazón, que se pone gigante) y la franja de abajo (ahí se mueve Roma).
```

### final
```
Un festejo en la colina de noche: guirnaldas de luces, farolitos de papel de colores, globos, confeti en el aire y fuegos artificiales suaves en el cielo; el castillo pequeño a lo lejos.
Despejado: el centro y la mitad de abajo (ahí va la foto de grupo con todos los personajes).
```

## Después
- No tocar el código del juego: solo agregar las imágenes en `squishy/arte/fondos/`.
- Para que se vean en el celular hay que subirlas a GitHub (commit + push) y hacer Deploy en Hostinger.
  Si preferís, mandáselas a Claude y él las optimiza, las sube y revisa cómo quedan.
