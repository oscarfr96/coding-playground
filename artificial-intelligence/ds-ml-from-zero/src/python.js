import {example} from './example.js'

const reference = (name, ...entries) => ({kind: 'library', name, entries})
const section = (id, title, theory, details = {}) => ({id, title, theory, ...details})

export const pythonChapter = {
  id: 'python', number: '01', short: 'Python para datos', title: 'Python para Data Science',
  description: 'Una guía de consulta del lenguaje y de las herramientas para representar, transformar y resumir datos.',
  sections: [
    section('entorno', 'Intérprete, entornos y notebooks', [
      'El **intérprete** ejecuta instrucciones de Python. Un archivo `.py` guarda una secuencia de instrucciones. Un notebook `.ipynb` las distribuye en celdas que comparten la memoria de un proceso, el **kernel**. Reiniciar el kernel y ejecutar las celdas de arriba abajo permite comprobar que el análisis se puede repetir.',
      'Un **entorno virtual** aísla los paquetes de un proyecto. `python -m venv .venv` lo crea. Dentro del entorno, `python -m pip install numpy pandas scikit-learn jupyterlab` instala las dependencias. En Windows puedes usar directamente `.venv/Scripts/python.exe` y en macOS o Linux, `.venv/bin/python`. Con ese intérprete, `python -m jupyterlab` abre el notebook.',
      'Una **importación** da acceso a un módulo. `import sys` permite consultar el intérprete y `import pandas as pd` asigna un nombre corto al paquete. Las celdas del libro ejecutan Python en el navegador y cada ejecución empieza con la memoria limpia.'
    ], example('Consultar la versión de Python', `import sys
print(sys.version.split()[0])`)),

    section('colecciones', 'Tipos de datos', [
      'En Python, **cada valor tiene un tipo**. El tipo define cómo se representa el dato y qué operaciones puedes hacer con él. Una **variable** es un nombre que se vincula a un valor con `=`. El tipo pertenece al valor y Python lo reconoce al ejecutar el programa.',
      reference('Tipos básicos de un dato',
        ['int', 'Número entero, positivo, negativo o cero. Sirve para recuentos e índices. Literales: `3`, `0`, `-8`.'],
        ['float', 'Número de coma flotante. Representa medidas y proporciones con precisión limitada. Se escribe con punto decimal: `2.5`.'],
        ['bool', 'Valor lógico. Sus dos valores son `True` y `False`. Las comparaciones producen booleanos que permiten decidir o filtrar.'],
        ['str', 'Secuencia inmutable de caracteres entre comillas. Conserva letras, espacios y ceros iniciales, como en `"007"`.'],
        ['NoneType', 'Tiene un único valor, `None`, que expresa ausencia. Se comprueba con `is None`. Un cero y una cadena vacía son datos distintos de una ausencia.']),
      'Los **tipos de colección** agrupan varios valores: `list` y `tuple` conservan posiciones, `dict` relaciona claves con valores y `set` conserva elementos únicos. Los siguientes apartados explican cuándo usar cada uno.',
      '`type(x)` devuelve el tipo de un objeto. `isinstance(x, str)` comprueba si pertenece a un tipo. Para **convertir** usa `int(x)`, `float(x)` o `str(x)`. La conversión exige una representación válida: `int("3.5")` produce `ValueError`.'
    ], example('Inspeccionar el tipo de un valor', `dato = «valor»
print(type(dato).__name__)`, 'Valor de dato', ['7','7.5','"007"','False','None','[7, 8]'])),

    section('operadores', 'Operadores y expresiones', [
      'Una **expresión** combina valores, nombres y operadores para producir otro valor. En análisis de datos aparecen al calcular una magnitud, comparar medidas y decidir qué filas conservar.',
      reference('Sintaxis esencial',
        ['+  -  *  /', 'Suma, resta, producto y división. Entre enteros, `/` también devuelve un float. Usa paréntesis para agrupar el cálculo.'],
        ['//  %  **', 'Cociente redondeado hacia abajo, resto de la división y potencia.'],
        ['==  !=  <  <=  >  >=', 'Comparan dos valores y devuelven un booleano. `=` asigna un nombre y `==` comprueba igualdad.'],
        ['and  or  not', 'Combinan o niegan condiciones. Con máscaras de pandas se usan `&`, `|` y `~`, encerrando cada comparación entre paréntesis.'])
    ], example('Comprobar si se alcanza un umbral', `medida = «valor»
print(medida >= 10)`, 'Medida', ['8','10','12'])),

    section('texto', 'Cadenas de texto', [
      'Una **cadena** (`str`) es una secuencia ordenada e inmutable de caracteres Unicode. Sus métodos devuelven nuevas cadenas. Guarda el resultado si quieres utilizar el texto transformado.',
      reference('Operaciones con str',
        ['s.strip()', 'Quita los espacios en blanco de los extremos.'],
        ['s.lower()', 'Devuelve el texto en minúsculas. Es útil para unificar etiquetas antes de agruparlas.'],
        ['s.replace(a, b)', 'Sustituye las apariciones de una subcadena por otra.'],
        ['s.split(separador)', 'Divide el texto y devuelve una lista de partes.'])
    ], example('Normalizar una etiqueta', `barrio = «valor»
print(barrio.strip().lower())`, 'Etiqueta', ['"  NORTE  "','"Sur "','"Centro"'])),

    section('listas', 'Listas e índices', [
      'Una **lista** (`list`) es una secuencia ordenada y mutable. Se escribe con corchetes, admite duplicados y permite mezclar tipos. Cada elemento ocupa una posición o **índice**, empezando por cero.',
      reference('Acceso y modificación',
        ['xs[i]', 'Devuelve un elemento. `xs[0]` accede al primero y `xs[-1]` al último. Un índice inexistente provoca `IndexError`.'],
        ['xs[inicio:fin]', 'Crea una lista con el tramo solicitado. Incluye el inicio y excluye el fin. Si omites un extremo, el tramo llega hasta ese lado de la lista.'],
        ['xs[i] = valor', 'Reemplaza el elemento de esa posición.'],
        ['xs.append(valor)', 'Añade un elemento al final de la lista existente. Devuelve `None`.'],
        ['len(xs)', 'Cuenta los elementos, incluidos los repetidos.'])
    ], example('Leer una posición de la lista', `medidas = [60, 80, 100]
print(medidas[«valor»])`, 'Índice', ['0','1','-1'])),

    section('tuplas-conjuntos', 'Tuplas y conjuntos', [
      'Una **tupla** (`tuple`) conserva orden y duplicados, y sus posiciones quedan fijas al crearla. Resulta práctica para coordenadas o dimensiones. `(3, 2)` contiene dos elementos y `(3,)` contiene uno. Puedes desempaquetarla asignando sus posiciones a varios nombres.',
      'Un **conjunto** (`set`) conserva valores únicos y permite comprobar pertenencia con `in`. Sus elementos deben ser hashables, como números, textos o tuplas de valores hashables. Carece de índice posicional. `set()` crea un conjunto vacío y `{}` crea un diccionario vacío.',
      reference('Operaciones de conjuntos',
        ['a | b', 'Unión. Reúne los elementos que aparecen en cualquiera de los conjuntos.'],
        ['a & b', 'Intersección. Conserva solo los elementos comunes.'],
        ['a - b', 'Diferencia. Conserva los elementos de a ausentes en b.'])
    ], example('Contar categorías distintas', `etiquetas = («valor»)
print(len(set(etiquetas)))`, 'Tupla', ['"A", "A", "B"','"A", "B", "C"'])),

    section('diccionarios', 'Diccionarios y claves', [
      'Un **diccionario** (`dict`) relaciona claves únicas con valores. Se escribe entre llaves y cada pareja tiene la forma `clave: valor`. Se consulta por clave y conserva el orden de inserción. Una ficha con campos de distinto tipo encaja bien en esta estructura.',
      reference('Operaciones con dict',
        ['d[clave]', 'Lee un campo obligatorio. Si falta la clave, se produce `KeyError`.'],
        ['d.get(clave, defecto)', 'Lee un campo opcional. Si falta, devuelve el valor por defecto, que es `None` cuando se omite.'],
        ['d[clave] = valor', 'Actualiza un valor o crea la entrada si la clave es nueva.'],
        ['clave in d', 'Comprueba si existe la clave, incluso cuando su valor es `None`.'],
        ['d.items()', 'Permite recorrer las parejas de clave y valor.'])
    ], example('Consultar un campo de una ficha', `casa = {"barrio": "Centro", "m2": 60}
print(casa.get(«valor», "sin registrar"))`, 'Clave', ['"barrio"','"m2"','"terraza"'])),

    section('control', 'Condiciones, bucles y comprensiones', [
      'El **flujo de control** determina qué instrucciones se ejecutan y cuántas veces. Python agrupa las instrucciones de un bloque mediante la **indentación**. Tras la cabecera terminada en dos puntos se suele sangrar con cuatro espacios.',
      reference('Estructuras de control',
        ['if / elif / else', 'Evalúa las condiciones en orden y ejecuta el primer bloque verdadero. El bloque opcional else recoge los demás casos.'],
        ['for x in valores', 'Recorre un iterable y asigna cada elemento al nombre x. `enumerate(valores)` permite obtener también su posición.'],
        ['while condición', 'Repite un bloque mientras la condición sea verdadera.'],
        ['[expresión for x in valores if condición]', 'Crea una lista mediante una transformación por elemento y un filtro opcional. La lista original conserva sus valores.'])
    ], example('Seleccionar medidas mediante una comprensión', `medidas = [4, 8, 12]
print([x for x in medidas if x >= «valor»])`, 'Mínimo', ['8','4','12'])),

    section('funciones', 'Funciones y valores de retorno', [
      'Una **función** es un bloque de código reutilizable con nombre. Se define con `def`. Los **parámetros** son los nombres de la definición y los **argumentos** son los valores que se pasan al llamarla. Las variables creadas dentro de la función son locales por defecto.',
      '`return` termina la llamada y entrega un valor que puede usarse en otro cálculo. Si se alcanza el final sin ejecutar un `return`, el resultado es `None`. `print()` escribe en la consola. Un parámetro con valor por defecto permite omitir ese argumento al llamar.'
    ], example('Convertir metros a centímetros', `def centimetros(metros):
    return metros * 100

print(centimetros(«valor»))`, 'Metros', ['2','0.5','3'])),

    section('registros', 'Registros, archivos y CSV', [
      'Un **registro** agrupa los campos de una observación. Una lista de diccionarios puede representar una tabla: cada diccionario corresponde a una fila y cada clave nombra una columna. `filas[0]["m2"]` selecciona primero una fila y después un campo.',
      'Un **CSV** guarda los campos como texto delimitado. Los encabezados dan nombre a las columnas. El separador y la codificación forman parte del formato que necesitas conocer para leerlo.',
      reference('Biblioteca estándar · csv',
        ['with open(ruta, encoding="utf-8", newline="") as f', 'Abre un archivo de texto y garantiza su cierre al salir del bloque.'],
        ['csv.DictReader(f)', 'Lee cada fila como un diccionario con las claves del encabezado. Por defecto separa con coma y conserva los campos como texto. Usa el argumento delimiter para otro separador.'],
        ['int(campo)', 'Convierte un campo válido a entero. Antes de convertir, decide cómo tratar vacíos o valores mal escritos. Un bloque try/except ValueError permite gestionar una conversión inválida.'])
    ], example('Leer una fila de un CSV en memoria', `import csv
from io import StringIO

archivo = StringIO("barrio,m2\\nCentro,60")
fila = next(csv.DictReader(archivo))
print(fila[«valor»])`, 'Columna', ['"barrio"','"m2"'])),

    section('numpy', 'Arrays y operaciones con NumPy', [
      'NumPy representa datos numéricos con un **array** (`ndarray`). Sus elementos comparten un tipo y se organizan en uno o más ejes. Un vector tiene un eje y una matriz, dos. La **vectorización** aplica una operación a los elementos de un array sin escribir un bucle en Python.',
      reference('NumPy · creación, atributos y cálculo',
        ['np.array(valores)', 'Construye un array a partir de una secuencia. El argumento dtype permite elegir el tipo de sus elementos.'],
        ['a.shape / a.dtype', 'Atributos sin paréntesis. shape devuelve las dimensiones como tupla y dtype identifica el tipo almacenado.'],
        ['a * k', 'Multiplica cada elemento por el escalar k. Entre arrays, las dimensiones deben coincidir o ser compatibles mediante broadcasting.'],
        ['a.mean(axis=0)', 'Promedia a lo largo del primer eje. En una matriz de filas y columnas produce una media por columna. Sin axis, calcula una media global.'])
    ], example('Multiplicar cada medida por el mismo factor', `import numpy as np
medidas = np.array([2, 4, 6])
print(medidas * «valor»)`, 'Factor', ['2','3','0.5'])),

    section('pandas', 'Tablas y filtros con pandas', [
      'Un **DataFrame** es una tabla con dos ejes etiquetados, filas y columnas. Cada columna puede tener su propio tipo. Una **Series** es una secuencia con índice y un solo dtype. Seleccionar una columna por nombre devuelve una Series.',
      reference('pandas · construir y seleccionar',
        ['pd.DataFrame(datos)', 'Construye una tabla desde un diccionario de columnas de igual longitud o desde una secuencia de registros.'],
        ['df["m2"] / df[["m2"]]', 'Un nombre selecciona una Series. Una lista de nombres conserva la estructura de DataFrame, incluso si contiene una sola columna.'],
        ['df.loc[filas, columnas]', 'Selecciona por etiquetas. También admite una máscara booleana para conservar las filas que cumplen una condición.'],
        ['df.iloc[i, j]', 'Selecciona por posición entera. La primera fila y la primera columna están en la posición cero.'])
    ], example('Filtrar una columna por superficie', `import pandas as pd
df = pd.DataFrame({"m2": [40, 60, 80]})
print(df.loc[df["m2"] >= «valor», "m2"].tolist())`, 'Mínimo en m²', ['60','40','80'])),

    section('resumen', 'Ausencias, grupos y agregaciones', [
      'Un **valor ausente** registra que se desconoce una observación. pandas puede representarlo con `NaN`, `pd.NA`, `NaT` o `None`, según el tipo de la columna. Detecta las ausencias antes de decidir si conservarlas, sustituirlas o eliminar filas.',
      'Una **agregación** reduce una colección a un resumen, como una suma o una media. `groupby` forma grupos según una o varias claves y permite aplicar la misma agregación a cada grupo.',
      reference('pandas · resumir una Series',
        ['s.isna().sum()', 'isna() marca las ausencias y sum() cuenta las marcas verdaderas.'],
        ['s.count() / s.size', 'count() cuenta los datos presentes. El atributo size incluye todas las posiciones.'],
        ['s.mean()', 'Calcula la media omitiendo ausencias por defecto. Sustituirlas por cero cambia el significado del cálculo.'],
        ['df.groupby("grupo")["m2"].mean()', 'Agrupa las filas, selecciona la medida y devuelve su media por grupo.'])
    ], example('Resumir medidas por zona', `import pandas as pd
df = pd.DataFrame({"zona": ["A", "A", "B"], "m2": [40, 60, 80]})
print(df.groupby("zona")["m2"].«valor»())`, 'Agregación', ['mean','sum','count']))
  ]
}
