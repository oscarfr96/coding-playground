import {example} from './example.js'

const reference = (name, ...entries) => ({kind: 'library', name, entries})
const section = (id, title, theory, details = {}) => ({id, title, theory, ...details})

export const pythonChapter = {
  id: 'python', number: '01', short: 'Python para datos', title: 'Python para Data Science',
  description: 'Te pasan un archivo de anuncios y necesitas comparar barrios. Empieza por guardar una ficha con Python, lee después las filas del archivo y termina con una tabla que puedas filtrar y resumir.',
  sections: [
    section('primera-celda', 'Tu primera cuenta con Python', [
      'Una vivienda cuesta 180 000 € y mide 60 m². Para compararla con otra te interesa el precio por metro cuadrado. Puedes hacer la cuenta a mano antes de escribir una sola línea. ¿Cuánto sale al repartir el precio entre esos 60 metros?',
      '^^Python lee la celda de arriba abajo^^. Las dos primeras líneas ponen nombre a los datos. En la tercera, la barra divide y `print()` muestra el resultado en la salida. Prueba después con 90 m² y el mismo precio.'
    ], example('Repartir el precio entre los metros cuadrados', `precio_eur = 180000
superficie_m2 = «valor»
print(precio_eur / superficie_m2, "€/m²")`, 'Superficie en m²', [
      ['60', '180 000 dividido entre 60 da 3000 €/m². La división de Python devuelve un número con parte decimal, de ahí el 3000.0 de la salida.'],
      ['90', 'Repartes el mismo importe entre más metros. Cada uno sale a 2000 €, por eso baja el precio por m².']
    ])),

    section('entorno', 'Intérprete, entornos y notebooks', [
      "Puedes probar todo este capítulo en el navegador. Pulsa **Ejecutar** en la celda de este apartado. La cifra que aparece te dice qué versión de Python acaba de leer la instrucción. A ese programa que lee y ejecuta tu código lo llamamos **intérprete**.",
      "Si trabajas en tu equipo, un archivo `.py` guarda instrucciones que se leen de arriba abajo. Un notebook (`.ipynb`) las reparte en celdas que comparten memoria a través de un proceso llamado **kernel**. Si ejecutas la tercera celda antes que la primera, puede faltar una variable. ^^Reiniciar el kernel y ejecutar en orden^^ es una buena prueba de que otra persona podrá repetir tu análisis.",
      "En el libro, ^^cada ejecución empieza con la memoria limpia^^. Por eso verás `import pandas as pd` en varios ejemplos. Cada uno carga la herramienta que necesita y le da un nombre corto, `pd`. El ejemplo que sigue solo necesita `sys`, que viene con Python.",
      reference('Para trabajar en tu equipo',
        ['python -m venv .venv', 'Crea un entorno virtual. Dentro de él puedes instalar las herramientas del proyecto sin mezclar sus versiones con las de otros proyectos.'],
        ['Intérprete del entorno', 'Usa `.venv/Scripts/python.exe` en Windows o `.venv/bin/python` en macOS y Linux en lugar de python en los dos comandos siguientes.'],
        ['python -m pip install numpy pandas scikit-learn jupyterlab', 'Instala el entorno de notebooks y las bibliotecas de datos que usarás en el libro.'],
        ['python -m jupyterlab', 'Abre JupyterLab. Crea un notebook de Python y prueba en él la cuenta del apartado anterior.'])
    ], example('Consultar la versión de Python', `import sys
print(sys.version.split()[0])`,
      'Los tres números identifican la versión del intérprete que acaba de ejecutar la celda. `split()` separa la descripción por espacios y `[0]` conserva el primer fragmento. En tu equipo puede aparecer otra versión.')),

    section('colecciones', 'Tipos de datos', [
      "Guarda `codigo = \"007\"` y `habitaciones = 7`. El primero identifica una vivienda y el segundo permite contar habitaciones. Aunque ambos llevan un siete, sumar una habitación tiene sentido y sumar uno al identificador apuntaría a otra ficha.",
      "En Python, `=` vincula un nombre con un valor. Cada valor tiene un **tipo**, que determina qué operaciones admite. Las comillas del ejemplo le dicen al intérprete que conserve el código como texto, incluidos los ceros iniciales.",
      reference('Tipos básicos de un dato',
        ['int', 'Número entero, positivo, negativo o cero. Sirve para recuentos e índices. Literales: `3`, `0`, `-8`.'],
        ['float', 'Número de coma flotante. Representa medidas y proporciones con precisión limitada. Se escribe con punto decimal: `2.5`.'],
        ['bool', 'Valor lógico. Sus dos valores son `True` y `False`. Las comparaciones producen booleanos que permiten decidir o filtrar.'],
        ['str', 'Secuencia inmutable de caracteres entre comillas. Conserva letras, espacios y ceros iniciales, como en `"007"`.'],
        ['NoneType', 'Tiene un único valor, `None`, que expresa ausencia. Se comprueba con `is None`. Un cero y una cadena vacía son datos distintos de una ausencia.']),
      'Los **tipos de colección** agrupan varios valores: `list` y `tuple` conservan posiciones, `dict` relaciona claves con valores y `set` conserva elementos únicos. Los siguientes apartados explican cuándo usar cada uno.',
      '`type(x)` devuelve el tipo de un objeto. `isinstance(x, str)` comprueba si pertenece a un tipo. Para **convertir** usa `int(x)`, `float(x)` o `str(x)`. La conversión exige una representación válida: `int("3.5")` produce `ValueError`.'
    ], example('Inspeccionar el tipo de un valor', `dato = «valor»
print(type(dato).__name__)`, 'Valor de dato', [
      ['7', '`7` se escribe sin comillas ni parte decimal. Python lo guarda como entero (`int`).'],
      ['7.5', 'El punto decimal de `7.5` indica un número de coma flotante (`float`).'],
      ['"007"', 'Las comillas convierten `007` en texto (`str`). Así conserva los dos ceros de la izquierda.'],
      ['False', '`False` es uno de los dos valores del tipo lógico (`bool`).'],
      ['None', '`None` expresa una ausencia y tiene su propio tipo, `NoneType`.'],
      ['[7, 8]', 'Los corchetes reúnen dos enteros. Al preguntar por el conjunto de ambos aparece `list`.']
    ])),

    section('operadores', 'Operadores y expresiones', [
      "Imagina un filtro de anuncios que pide un mínimo de 10 m² de terraza. Antes de escribir el filtro, prueba tres medidas a mano. Ocho queda fuera, diez entra justo en el límite y doce lo supera. En Python toda esa decisión cabe en una **expresión**, `medida >= 10`.",
      reference('Sintaxis esencial',
        ['+  -  *  /', 'Suma, resta, producto y división. Entre enteros, `/` también devuelve un float. Usa paréntesis para agrupar el cálculo.'],
        ['//  %  **', 'Cociente redondeado hacia abajo, resto de la división y potencia.'],
        ['==  !=  <  <=  >  >=', 'Comparan dos valores y devuelven un booleano. `=` asigna un nombre y `==` comprueba igualdad.'],
        ['and  or  not', 'Combinan o niegan condiciones. Con máscaras de pandas se usan `&`, `|` y `~`, encerrando cada comparación entre paréntesis.'])
    ], example('Comprobar si se alcanza un umbral', `medida = «valor»
print(medida >= 10)`, 'Medida', [
      ['8', '8 queda por debajo de 10, así que la comparación devuelve `False`.'],
      ['10', 'El signo `>=` incluye la igualdad. Por eso 10 cumple justo el mínimo y aparece `True`.'],
      ['12', '12 supera el mínimo de 10. Python expresa esa respuesta afirmativa con `True`.']
    ])),

    section('texto', 'Cadenas de texto', [
      "En una tabla aparecen «Norte», «NORTE» y « Norte ». A tus ojos son el mismo barrio. Python ve tres cadenas de texto distintas y, si cuentas anuncios por barrio, acabarás con tres grupos. Con `strip()` puedes quitar los espacios de los extremos y con `lower()` unificar las mayúsculas.",
      "Un texto o **cadena** (`str`) conserva sus caracteres en orden. Sus métodos devuelven un texto nuevo. Si quieres utilizar la etiqueta limpia más adelante, guárdala, por ejemplo con `barrio_limpio = barrio.strip().lower()`.",
      reference('Operaciones con str',
        ['s.strip()', 'Quita los espacios en blanco de los extremos.'],
        ['s.lower()', 'Devuelve el texto en minúsculas. Es útil para unificar etiquetas antes de agruparlas.'],
        ['s.replace(a, b)', 'Sustituye las apariciones de una subcadena por otra.'],
        ['s.split(separador)', 'Divide el texto y devuelve una lista de partes.'])
    ], example('Normalizar una etiqueta', `barrio = «valor»
print(barrio.strip().lower())`, 'Etiqueta', [
      ['"  NORTE  "', '`strip()` quita los espacios de los extremos y `lower()` pasa las cinco letras a minúsculas. Queda `norte`.'],
      ['"Sur "', 'Primero desaparece el espacio final. Después la S pasa a minúscula y queda `sur`.'],
      ['"Centro"', 'La etiqueta ya venía sin espacios. Solo cambia la C inicial y queda `centro`.']
    ])),

    section('listas', 'Listas e índices', [
      "Piensa en tres casillas, una con 60 m², otra con 80 y otra con 100. Una **lista** las guarda en ese orden y permite cambiar su contenido. Python numera las casillas desde cero. Así, `medidas[1]` te lleva a la segunda. Prueba también ^^el índice −1^^ en el dibujo de abajo.",
      reference('Acceso y modificación',
        ['xs[i]', 'Devuelve un elemento. `xs[0]` accede al primero y `xs[-1]` al último. Un índice inexistente provoca `IndexError`.'],
        ['xs[inicio:fin]', 'Crea una lista con el tramo solicitado. Incluye el inicio y excluye el fin. Si omites un extremo, el tramo llega hasta ese lado de la lista.'],
        ['xs[i] = valor', 'Reemplaza el elemento de esa posición.'],
        ['xs.append(valor)', 'Añade un elemento al final de la lista existente. Devuelve `None`.'],
        ['len(xs)', 'Cuenta los elementos, incluidos los repetidos.'])
    ], example('Leer una posición de la lista', `medidas = [60, 80, 100]
print(medidas[«valor»])`, 'Índice', [
      ['0', 'El índice 0 abre la primera casilla, que contiene 60.'],
      ['1', 'Python empieza a contar posiciones en cero. El índice 1 cae en la segunda casilla, la de 80.'],
      ['-1', 'Un índice negativo cuenta desde el final. El último elemento, en la posición −1, es 100.']
    ])),

    section('tuplas-conjuntos', 'Tuplas y conjuntos', [
      "La pareja `(3, 2)` podría describir una tabla de tres filas y dos columnas. Para conservar ese orden puedes usar una **tupla**. Sus posiciones quedan fijas y puedes darles nombre con `filas, columnas = (3, 2)`. La coma también cuenta al construir una tupla de un solo elemento, como `(3,)`.",
      "Ahora imagina que quieres saber cuántos barrios hay en la tabla. Guarda sus nombres en un **conjunto** (`set`) y cada barrio aparecerá una sola vez. Puedes preguntar si contiene `\"Norte\"` con `in`. Los números y las cadenas pueden ser elementos de un conjunto. Una lista, que puede cambiar, no puede serlo. `set()` crea el conjunto vacío.",
      reference('Operaciones de conjuntos',
        ['a | b', 'Unión. Reúne los elementos que aparecen en cualquiera de los conjuntos.'],
        ['a & b', 'Intersección. Conserva solo los elementos comunes.'],
        ['a - b', 'Diferencia. Conserva los elementos de a ausentes en b.'])
    ], example('Contar categorías distintas', `etiquetas = («valor»)
print(len(set(etiquetas)))`, 'Tupla', [
      ['"A", "A", "B"', 'Al formar el conjunto, las dos A ocupan una sola entrada. Quedan dos etiquetas distintas, A y B.'],
      ['"A", "B", "C"', 'Cada letra es distinta. El conjunto conserva tres elementos y `len()` devuelve 3.']
    ])),

    section('diccionarios', 'Diccionarios y claves', [
      "Si te pido el barrio de una vivienda, es más fácil buscar el campo `barrio` que recordar en qué posición lo guardaste. Un **diccionario** relaciona cada clave con un valor. Así, una sola ficha puede guardar un barrio como texto y una superficie como número.",
      reference('Operaciones con dict',
        ['d[clave]', 'Lee un campo obligatorio. Si falta la clave, se produce `KeyError`.'],
        ['d.get(clave, defecto)', 'Lee un campo opcional. Si falta, devuelve el valor por defecto, que es `None` cuando se omite.'],
        ['d[clave] = valor', 'Actualiza un valor o crea la entrada si la clave es nueva.'],
        ['clave in d', 'Comprueba si existe la clave, incluso cuando su valor es `None`.'],
        ['d.items()', 'Permite recorrer las parejas de clave y valor.'])
    ], example('Consultar un campo de una ficha', `casa = {"barrio": "Centro", "m2": 60}
print(casa.get(«valor», "sin registrar"))`, 'Clave', [
      ['"barrio"', 'La clave `barrio` existe y lleva al texto `Centro`.'],
      ['"m2"', 'La clave `m2` identifica el campo que guarda el número 60.'],
      ['"terraza"', 'La ficha carece del campo `terraza`. `get()` devuelve el texto alternativo que le dimos, `sin registrar`.']
    ])),

    section('control', 'Condiciones, bucles y comprensiones', [
      "Para encontrar las viviendas grandes podrías recorrer las fichas una a una y apartar las que alcanzan el mínimo. `for` hace el recorrido e `if` comprueba la condición. La sangría indica qué instrucciones forman parte del mismo bloque. Por convenio, se usan cuatro espacios.",
      reference('Estructuras de control',
        ['if / elif / else', 'Evalúa las condiciones en orden y ejecuta el primer bloque verdadero. El bloque opcional else recoge los demás casos.'],
        ['for x in valores', 'Recorre un iterable y asigna cada elemento al nombre x. `enumerate(valores)` permite obtener también su posición.'],
        ['while condición', 'Repite un bloque mientras la condición sea verdadera.'],
        ['[expresión for x in valores if condición]', 'Crea una lista mediante una transformación por elemento y un filtro opcional. La lista original conserva sus valores.'])
    ], example('Seleccionar medidas mediante una comprensión', `medidas = [4, 8, 12]
print([x for x in medidas if x >= «valor»])`, 'Mínimo', [
      ['8', 'Python prueba el mínimo con cada medida. Descarta 4 y conserva 8 y 12 en ese orden.'],
      ['4', 'Hasta la medida más pequeña alcanza 4. Las tres pasan el filtro.'],
      ['12', 'Solo 12 alcanza ese mínimo. Los corchetes indican que el resultado sigue siendo una lista.']
    ])),

    section('funciones', 'Funciones y valores de retorno', [
      "Cuando conviertes metros a centímetros en varios sitios, puedes escribir la regla una sola vez y darle un nombre. Eso hace una **función**. En `def centimetros(metros)`, `metros` es el **parámetro**, un hueco que se rellena en cada llamada. Al escribir `centimetros(2)`, el 2 es el **argumento** que ocupa ese hueco.",
      '`return` termina la llamada y ^^entrega un valor que puede usarse en otro cálculo^^. Si se alcanza el final sin ejecutar un `return`, el resultado es `None`. `print()` escribe en la consola. Un parámetro con valor por defecto permite omitir ese argumento al llamar.'
    ], example('Convertir metros a centímetros', `def centimetros(metros):
    return metros * 100

print(centimetros(«valor»))`, 'Metros', [
      ['2', 'Cada metro contiene 100 centímetros. La función devuelve 2 × 100 y `print()` muestra 200.'],
      ['0.5', 'Medio metro contiene 50 centímetros. El argumento decimal hace que el producto aparezca como `50.0`.'],
      ['3', 'Tres metros son tres grupos de 100 centímetros. La llamada devuelve 300 y `print()` lo muestra.']
    ])),

    section('registros', 'Registros, archivos y CSV', [
      "Hasta aquí has consultado campos sueltos. Para guardar una calle entera, puedes reunir una ficha por vivienda en una lista. Cada ficha es un **registro**. La expresión `filas[0][\"m2\"]` hace dos movimientos fáciles de seguir. Primero abre la primera ficha y después lee la superficie.",
      'Un **CSV** guarda los campos como texto delimitado. Los encabezados dan nombre a las columnas. El separador y la codificación forman parte del formato que necesitas conocer para leerlo.',
      reference('Biblioteca estándar · csv',
        ['with open(ruta, encoding="utf-8", newline="") as f', 'Abre un archivo de texto y garantiza su cierre al salir del bloque.'],
        ['csv.DictReader(f)', 'Lee cada fila como un diccionario con las claves del encabezado. Por defecto separa con coma y conserva los campos como texto. Usa el argumento delimiter para otro separador.'],
        ['int(campo)', 'Convierte un campo válido a entero. Antes de convertir, decide cómo tratar vacíos o valores mal escritos. Un bloque try/except ValueError permite gestionar una conversión inválida.'])
    ], example('Leer una fila de un CSV en memoria', `import csv
from io import StringIO

archivo = StringIO("barrio,m2\\nCentro,60")
fila = next(csv.DictReader(archivo))
print(fila[«valor»])`, 'Columna', [
      ['"barrio"', 'El lector usa los encabezados como claves. Bajo `barrio`, en esa única fila, encuentra el texto `Centro`.'],
      ['"m2"', 'Se ve 60 porque esa es la segunda celda del CSV. Sigue siendo texto. Prueba `print(type(fila["m2"]).__name__)` para verlo.']
    ])),

    section('numpy', 'Arrays y operaciones con NumPy', [
      "Supón que tres sensores dan medidas en metros y necesitas centímetros. Podrías recorrer la lista con un bucle. Con un **array** de NumPy basta escribir `medidas * 100` para multiplicar cada lectura. Prueba la misma operación con una lista pequeña y un factor entero. Una lista repite sus elementos. ^^El array multiplica sus valores^^.",
      "Un array (`ndarray`) tiene uno o más ejes y sus elementos comparten un tipo. Aplicar una operación a sus valores sin escribir el bucle en Python se llama **vectorizar**.",
      reference('NumPy · creación, atributos y cálculo',
        ['np.array(valores)', 'Construye un array a partir de una secuencia. El argumento dtype permite elegir el tipo de sus elementos.'],
        ['a.shape / a.dtype', 'Atributos sin paréntesis. shape devuelve las dimensiones como tupla y dtype identifica el tipo almacenado.'],
        ['a * k', 'Multiplica cada elemento por el escalar k. Entre arrays, las dimensiones deben coincidir o ser compatibles mediante broadcasting.'],
        ['a.mean(axis=0)', 'Promedia a lo largo del primer eje. En una matriz de filas y columnas produce una media por columna. Sin axis, calcula una media global.'])
    ], example('Multiplicar cada medida por el mismo factor', `import numpy as np
medidas = np.array([2, 4, 6])
print(medidas * «valor»)`, 'Factor', [
      ['2', 'NumPy duplica cada posición. Los tres productos son 4, 8 y 12.'],
      ['3', 'El factor 3 se aplica por separado a 2, 4 y 6. El array resultante contiene 6, 12 y 18.'],
      ['0.5', 'Multiplicar por 0.5 parte cada medida por la mitad. Los puntos en `[1. 2. 3.]` indican valores de coma flotante.']
    ])),

    section('pandas', 'Tablas y filtros con pandas', [
      "Imagina que abres un cuaderno por una tabla de viviendas. Puedes leerla de arriba abajo para comparar superficies o de izquierda a derecha para conocer una vivienda. En pandas la tabla entera es un **DataFrame** y una columna como `df[\"m2\"]` es una **Series**. Ambas conservan etiquetas para localizar los datos.",
      reference('pandas · construir y seleccionar',
        ['pd.DataFrame(datos)', 'Construye una tabla desde un diccionario de columnas de igual longitud o desde una secuencia de registros.'],
        ['df["m2"] / df[["m2"]]', 'Un nombre selecciona una Series. Una lista de nombres conserva la estructura de DataFrame, incluso si contiene una sola columna.'],
        ['df.loc[filas, columnas]', 'Selecciona por etiquetas. También admite una máscara booleana para conservar las filas que cumplen una condición.'],
        ['df.iloc[i, j]', 'Selecciona por posición entera. La primera fila y la primera columna están en la posición cero.'])
    ], example('Filtrar una columna por superficie', `import pandas as pd
df = pd.DataFrame({"m2": [40, 60, 80]})
print(df.loc[df["m2"] >= «valor», "m2"].tolist())`, 'Mínimo en m²', [
      ['60', '40 queda fuera y tanto 60 como 80 alcanzan el mínimo. `tolist()` presenta las dos superficies como lista.'],
      ['40', 'Las tres superficies alcanzan 40 m², ^^incluida la primera por igualdad^^.'],
      ['80', 'El filtro deja una sola fila. De ella se extrae la superficie, de ahí la lista `[80]`.']
    ])),

    section('resumen', 'Ausencias, grupos y agregaciones', [
      "Una superficie en blanco dice «todavía no la conocemos». Si la sustituyes por cero, la media baja como si hubieras medido una vivienda de cero metros cuadrados. Comprueba primero ^^cuántas medidas faltan^^ con `isna()`. Según el tipo de la columna verás ausencias representadas como `NaN`, `pd.NA`, `NaT` o `None`.",
      "Para comparar barrios, imagina que repartes las fichas en montones, uno por zona. `groupby` forma esos montones y una **agregación** resume cada uno. En la celda puedes hacer tres preguntas sobre las mismas filas. ¿Qué superficie media hay en cada zona? ¿Cuántos metros reúnen? ¿Cuántas superficies se registraron?",
      reference('pandas · resumir una Series',
        ['s.isna().sum()', 'isna() marca las ausencias y sum() cuenta las marcas verdaderas.'],
        ['s.count() / s.size', 'count() cuenta los datos presentes. El atributo size incluye todas las posiciones.'],
        ['s.mean()', 'Calcula la media omitiendo ausencias por defecto. Sustituirlas por cero cambia el significado del cálculo.'],
        ['df.groupby("grupo")["m2"].mean()', 'Agrupa las filas, selecciona la medida y devuelve su media por grupo.'])
    ], example('Resumir medidas por zona', `import pandas as pd
df = pd.DataFrame({"zona": ["A", "A", "B"], "m2": [40, 60, 80]})
print(df.groupby("zona")["m2"].«valor»())`, 'Agregación', [
      ['mean', 'En A se reparten 100 m² entre dos viviendas y salen 50 m² de media. B tiene una sola vivienda, así que su media es 80 m².'],
      ['sum', 'A reúne 40 + 60 = 100 m². En B la única superficie aporta los 80 m² del total.'],
      ['count', '`count()` cuenta superficies registradas. Hay dos en A y una en B. La unidad de esta salida es viviendas con dato.']
    ]))
  ]
}
