# Dirección visual · Del software a los datos

Esta guía recoge la identidad visual del libro y su web, con pautas para ampliar el temario, los experimentos y la hoja de consulta.

## Identidad

El título es **Del software a los datos**, con **Data Science & ML desde cero** debajo. El símbolo elegido es **La tecla**. El signo de terminal y el punto rosa representan el paso del software a los datos. El recuadro amarillo con borde negro comparte el lenguaje visual de los controles del sitio.

La cabecera y el pie usan `public/logo-la-tecla.png` y la pestaña usa `public/favicon-la-tecla.png`. El icono en alta resolución está en `brand/propuestas-icono/la-tecla.png` con fondo transparente. La cubierta preliminar lo lleva en su esquina superior.

## Carácter

**Diseño editorial lúdico con ilustración de tinta a mano alzada.** Del portfolio vienen el papel cálido y el azul, el rosa, el verde y el amarillo. De las referencias impresas vienen los dibujos negros, los titulares de peso y las manchas de color pensadas como parte de la composición. El amarillo con borde negro marca acciones concretas, como empezar a leer, avanzar por el carrusel o ejecutar código.

Para buscar más referencias, prueba `playful editorial design`, `hand-drawn editorial illustration`, `independent illustrated book covers` y `risograph-inspired editorial layout`. La risografía es una referencia para el uso de colores planos y pocos tonos.

## Referencias

Las imágenes de Desktop/arte-libro son la base de esta revisión.

- 1-menu.jpg aporta la distribución de la cabecera. Navegación en una cápsula a la izquierda, nombre centrado y herramientas a la derecha.
- 2.png aporta superficies amplias, esquinas redondeadas y jerarquía entre título editorial y controles pequeños.
- 3.jpg aporta el espacio en blanco y el color difuso en los márgenes.
- 4.jpg y 5.jpg aportan gradientes pastel, formas suaves y contraste entre una composición expresiva y una interfaz limpia.
- portada/1.jpg aporta el trazo espontáneo de los dibujos, los fondos de color y la relación entre ilustración y título.
- portada/3.jpg aporta una escena dibujada dentro de un bloque de color. portada/5.jpg aporta el trazo irregular, grueso y con carácter.
- `95439bc77f113351e2d47f3112b3f6ed.jpg` aporta la sans serif pesada, el espaciado apretado en titulares y la composición por bloques.
- `ef0680d0846a0e63169dd5d6a66b63c5.jpg` aporta la indicación de arrastre en un recuadro amarillo con borde oscuro.

Las ocho ilustraciones de ImageGen están en `public/illustrations/tinta/`. Utilizan trazos negros, formas reconocibles y fondos transparentes. Los gráficos didácticos conservan sus propios ejes, escalas y anotaciones.

| Tema | Dibujo | Fondo de tarjeta |
| --- | --- | --- |
| Introducción | Mapa doblado y lápiz | `#F0EEE8` |
| Python para datos | Portátil con código | `#F7E6BC` |
| Estadística y probabilidad | Dados en movimiento | `#E8DEF1` |
| Análisis exploratorio | Lupa sobre una tabla | `#DBEAE4` |
| Regresión lineal | Recta de ajuste y puntos | `#F3DED3` |
| Regresión logística | Sigmoide y grupos de puntos | `#DFE7F2` |
| Glosario | Fichas de consulta | `#EEE4E6` |
| Extra | Conectores y cable | `#EDE9DF` |

Cada capítulo presenta el mismo dibujo en la tarjeta y la apertura de lectura. La cubierta preliminar está en `brand/portada-preliminar.png`. Combina fondo crema, título negro, subtítulo amarillo y una escena en tinta sobre azul. La escena muestra una figura ajustando una regla a una nube de datos que sale de un portátil.

## Tipografía y color

DM Sans es la familia tipográfica del sitio y la cubierta. Los títulos de portada, capítulos y apartados usan peso 700 con espaciado corto. Las figuras y las secciones de consulta mantienen ese peso con cuerpos más pequeños. El texto corrido y los controles usan pesos 400 a 600. La monoespaciada identifica el código, la salida de consola y la indicación de arrastre.

El fondo es blanco cálido #FAFAF8, la tinta #242422 y el texto secundario #6B6B68. Lavanda #E8DEF1, melocotón #F7B99C, amarillo #F7E6BC y verde #DBEAE4 acompañan los capítulos. Los gradientes combinan dos o tres de esos colores y conservan transiciones amplias.

## Composición

La portada comienza con una bienvenida breve. El carrusel de capítulos permite recorrer el libro con controles de anterior y siguiente, desplazamiento horizontal y gestos táctiles. Cada tarjeta combina su dibujo, título, resumen y enlace.

La cabecera permanece visible. Durante la lectura, una segunda barra horizontal permite viajar entre capítulos y señala el actual con un subrayado discreto. En móvil, esta barra se desliza y mantiene visible el capítulo seleccionado. El índice lateral conserva su función de navegar entre apartados.

Las superficies grandes tienen esquinas redondeadas. Los controles de acción destacados tienen esquinas suaves, relleno amarillo y borde negro. Los fondos pastel identifican capítulos y los gradientes difusos acompañan algunas zonas de presentación. Los movimientos de interacción son breves y respetan la preferencia de movimiento reducido.

## Adaptación e interacción

- En escritorio, la cabecera distribuye navegación a la izquierda, nombre del sitio centrado y búsqueda y menú a la derecha.
- El carrusel muestra cuatro tarjetas en pantallas amplias, tres o dos en tamaños intermedios y una tarjeta con parte de la siguiente en móvil. Los controles se desactivan al alcanzar cada extremo.
- Las tarjetas completas enlazan a su capítulo. El foco de teclado es visible y se puede recorrer el carrusel con botones, arrastre de ratón o desplazamiento táctil.
- La barra horizontal de capítulos usa enlaces discretos y un subrayado lavanda para señalar la ubicación actual.
- El índice de apartados permanece a la izquierda durante la lectura en escritorio. Su estado plegado se recuerda. En móvil se abre desde una barra compacta que muestra el apartado actual.
- Los títulos de destino quedan visibles debajo de las barras fijas al navegar.

## Lectura y ejemplos

1. Cada lección abre con una explicación autónoma del concepto y sus variantes. La negrita identifica términos y el subrayado destaca reglas, decisiones y conclusiones que merece la pena recordar.
2. Las funciones, métodos, atributos y selectores se explican junto a su sintaxis.
3. Un ejemplo sencillo reúne entrada, código editable y salida real en una sola figura.
4. El índice lateral señala el apartado visible y permite plegarlo. En móvil, una barra compacta abre la lista.
5. La página de lectura mantiene un fondo uniforme. El color se concentra en navegación, cabeceras de código y notas.
6. El buscador incluye conceptos, métodos y código de los ejemplos.
7. Los visuales de modelos reúnen controles, gráfico, métricas y un desplegable con el cálculo ejecutable en Python. Los ejes conservan sus unidades y los colores distinguen observaciones, predicciones y residuos.
8. La hoja de consulta se abre desde la navegación principal, el menú del libro y el pie de página. Cada entrada enlaza a su lección y se puede localizar mediante el filtro.

## Archivos de referencia del proyecto

- `src/redesign.css` contiene la dirección visual actual.
- `src/ArchiveHome.jsx` define la bienvenida y el carrusel.
- `src/ChapterArt.jsx` asigna cada dibujo.
- `src/ChapterNavigator.jsx` define la navegación horizontal.
- `src/ReaderLayout.jsx` organiza el índice lateral y la lectura.
- `design-previews/` conserva capturas de portada, lectura y móvil.
