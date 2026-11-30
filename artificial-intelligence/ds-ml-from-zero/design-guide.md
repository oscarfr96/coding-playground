# Dirección visual · Apuntes de datos

Línea de diseño aprobada el 30 de noviembre de 2026. Esta guía recoge la portada, la navegación y la lectura de la versión actual para dar continuidad visual a las próximas ampliaciones.

## Carácter

Estilo editorial limpio y cálido, con aire entre elementos, títulos de libro, tarjetas pastel y dibujos de objetos a mano alzada. Los gradientes difusos aportan color de fondo. La bienvenida es breve y el carrusel de capítulos ocupa el lugar principal de la portada.

## Referencias

Las imágenes de Desktop/arte-libro son la base de esta revisión.

- 1-menu.jpg aporta la distribución de la cabecera. Navegación en una cápsula a la izquierda, nombre centrado y herramientas a la derecha.
- 2.png aporta superficies amplias, esquinas redondeadas y jerarquía entre título editorial y controles pequeños.
- 3.jpg aporta el espacio en blanco y el color difuso en los márgenes.
- 4.jpg y 5.jpg aportan gradientes pastel, formas suaves y contraste entre una composición expresiva y una interfaz limpia.
- portada/1.jpg aporta el trazo espontáneo de los dibujos, los fondos de color y la relación entre ilustración y título.
- portada/2.jpg, portada/3.jpg y portada/4.jpg aportan títulos de libro, tarjetas redondeadas y un tema reconocible por lámina.

Las ilustraciones representan objetos de cada tema mediante trazos negros irregulares, hachurado escaso y formas sencillas. La plancha generada con ImageGen está en `public/illustrations/chapters-ink.png`. Reúne un cuaderno para la introducción, un portátil para Python, dados y gráfico para estadística, una lupa para EDA, fichas para el glosario y una caja de herramientas para los extras.

| Tema | Dibujo | Fondo de tarjeta |
| --- | --- | --- |
| Introducción | Cuaderno abierto y lápiz | `#F0EEE8` |
| Python para datos | Portátil y taza | `#F7E6BC` |
| Estadística y probabilidad | Dados y gráfico de barras | `#E8DEF1` |
| Análisis exploratorio | Lupa sobre una tabla | `#DBEAE4` |
| Regresión lineal | Recta con puntos y lápiz | `#F3DED3` |
| Regresión logística | Sigmoide y grupos de puntos | `#DFE7F2` |
| Glosario | Fichas de consulta | `#EEE4E6` |
| Extra | Caja de herramientas | `#EDE9DF` |

Los dibujos conservan el fondo de la tarjeta mediante mezcla de multiplicación. Cada capítulo presenta el mismo objeto en su tarjeta y en la apertura de lectura.

Los dos dibujos de regresión comparten una plancha en `public/illustrations/regression-ink.png`. Sus capítulos siguen a EDA y preceden al glosario y a Extra.

## Tipografía y color

Instrument Serif regular en títulos y cursiva en acentos. DM Sans en texto, navegación y acciones. La monoespaciada se usa para código, expresiones y resultados.

El fondo es blanco cálido #FAFAF8, la tinta #242422 y el texto secundario #6B6B68. Lavanda #E8DEF1, melocotón #F7B99C, amarillo #F7E6BC y verde #DBEAE4 acompañan los capítulos. Los gradientes combinan dos o tres de esos colores y conservan transiciones amplias.

## Composición

La portada comienza con una bienvenida breve. El carrusel de capítulos permite recorrer el libro con controles de anterior y siguiente, desplazamiento horizontal y gestos táctiles. Cada tarjeta combina su dibujo, título, resumen y enlace.

La cabecera permanece visible. Durante la lectura, una segunda barra horizontal permite viajar entre capítulos y señala el actual con un subrayado discreto. En móvil, esta barra se desliza y mantiene visible el capítulo seleccionado. El índice lateral conserva su función de navegar entre apartados.

Las superficies grandes tienen radios de 20–26 px. Los controles usan cápsulas. Los fondos pastel identifican capítulos y los gradientes difusos acompañan las zonas de presentación. Los movimientos de interacción son breves y respetan la preferencia de movimiento reducido.

## Adaptación e interacción

- En escritorio, la cabecera distribuye navegación a la izquierda, nombre del sitio centrado y búsqueda y menú a la derecha.
- El carrusel muestra cuatro tarjetas en pantallas amplias, tres o dos en tamaños intermedios y una tarjeta con parte de la siguiente en móvil. Los controles se desactivan al alcanzar cada extremo.
- Las tarjetas completas enlazan a su capítulo. El foco de teclado es visible y el carrusel permite desplazamiento táctil.
- La barra horizontal de capítulos usa enlaces discretos y un subrayado lavanda para señalar la ubicación actual.
- El índice de apartados permanece a la izquierda durante la lectura en escritorio. Su estado plegado se recuerda. En móvil se abre desde una barra compacta que muestra el apartado actual.
- Los títulos de destino quedan visibles debajo de las barras fijas al navegar.

## Lectura y ejemplos

1. Cada lección abre con una explicación autónoma del concepto y sus variantes. Se destacan los términos importantes en negrita.
2. Las funciones, métodos, atributos y selectores se explican junto a su sintaxis.
3. Un ejemplo sencillo reúne entrada, código editable y salida real en una sola figura.
4. El índice lateral señala el apartado visible y permite plegarlo. En móvil, una barra compacta abre la lista.
5. La página de lectura mantiene un fondo uniforme. El color se concentra en navegación, cabeceras de código y notas.
6. El buscador incluye conceptos, métodos y código de los ejemplos.
7. Los visuales de modelos reúnen controles, gráfico, métricas y un desplegable con el cálculo ejecutable en Python. Los ejes conservan sus unidades y los colores distinguen observaciones, predicciones y residuos.

## Archivos de referencia del proyecto

- `src/redesign.css` contiene la dirección visual actual.
- `src/ArchiveHome.jsx` define la bienvenida y el carrusel.
- `src/ChapterArt.jsx` asigna cada dibujo.
- `src/ChapterNavigator.jsx` define la navegación horizontal.
- `src/ReaderLayout.jsx` organiza el índice lateral y la lectura.
- `design-previews/` conserva capturas de portada, lectura y móvil.
