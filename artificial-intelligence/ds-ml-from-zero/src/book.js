import {extraChapter} from './extra.js'
import {linearChapter,logisticChapter} from './regressionChapters.js'
import {pythonChapter} from './python.js'
import {example} from './example.js'

const steps = (...items) => ({kind: "steps", items})
const library = (name, ...entries) => ({kind: "library", name, entries})
const lesson = (id, title, theory, more = {}) => ({ id, title, theory, ...more })

export const chapters = [
  {
    id: 'introduccion', number: '00', title: 'Introducción', short: 'Introducción',
    description: 'De escribir aplicaciones a investigar preguntas con datos. El punto de partida de este cuaderno.',
    sections: [
      lesson('por-que', 'Por qué escribo este libro', [
        "Vengo del desarrollo full stack. Sé llevar una aplicación a producción. Ahora quiero aprender a **justificar una conclusión con datos**. Ante una tabla de viviendas me hago tres preguntas.",
        steps(
          "**¿Qué representa una fila?** Una vivienda puede aparecer en varios anuncios. Contar filas y contar viviendas daría respuestas distintas.",
          "**¿Qué resume una cifra?** Una superficie media de 100 m² es compatible con pisos muy parecidos o con una mezcla de estudios y casas enormes.",
          "**¿Qué ocurrirá con datos nuevos?** Un modelo de precios tendrá que funcionar también con viviendas que nunca vio durante el entrenamiento."
        ),
        "Este libro acompaña mi transición hacia la ciencia de datos y la ingeniería de ML e IA. Quiero conservar ejemplos que pueda repetir y, con la experiencia del trabajo, convertirlos en una referencia para quienes hagan el mismo recorrido."
      ]),
      lesson('recorrido', 'Cómo recorrer el cuaderno', [
        "Una **muestra de cinco viviendas** recorre los primeros capítulos. El mismo dato cambia de función a medida que avanzas.",
        steps(
          "**Representa.** En Python, guarda la superficie y el barrio de cada vivienda y elige las filas que cumplen una condición.",
          "**Resume.** En estadística, calcula el centro y la dispersión. Predice qué cambiará si una vivienda es mucho mayor que las demás.",
          "**Investiga.** En EDA, busca qué registro explica el cambio y decide qué comprobarías antes de entrenar un modelo."
        ),
        "Puedes modificar cada celda con **Ejecutar** y recuperar el original con **Restablecer**. El glosario está disponible durante la lectura. Los capítulos de regresión lineal y logística introducen modelos supervisados y su evaluación con scikit-learn. El recorrido futuro incluye árboles y boosting con XGBoost."
      ])
    ]
  },
  pythonChapter,
  {
    id: 'estadistica', number:'02', short:'Estadística y probabilidad', title:'Estadística y probabilidad',
    description:'Interpreta el centro, la dispersión y la incertidumbre antes de sacar conclusiones.',
    sections:[
      lesson('muestra','Población, muestra y variables',[
        "La **población** es el conjunto de unidades sobre el que quieres sacar conclusiones. Una **muestra** es el subconjunto que observas. La **unidad de observación** indica qué representa una fila. El modo de selección determina qué grupos quedan representados y qué sesgos pueden aparecer.",
        "Una **variable** registra una propiedad de cada unidad. Las categóricas identifican grupos, las discretas toman valores contables y las continuas representan medidas. Un identificador numérico también puede ser una etiqueta."
      ], example('Contar observaciones y categorías', `barrios = ["Norte", "Sur", "Norte"]
print(len(barrios), len(set(barrios)))`)),
      lesson('centro','Media, mediana y cuartiles',[
        "Las **medidas de centro** resumen la posición de una distribución. La **media** reparte la suma entre todas las observaciones. La **mediana** es el valor central al ordenar los datos. Si hay dos centrales, se promedian. Un extremo puede cambiar mucho la media mientras la mediana se mantiene estable.",
        "Los **cuartiles** sitúan tres cortes en los datos ordenados. Q1, Q2 y Q3 corresponden a los percentiles 25, 50 y 75. Q2 coincide con la mediana. Un cuantil puede caer entre dos valores observados.",
        library("pandas · Series",
          ["s.mean()","Calcula la media aritmética de los valores presentes."],
          ["s.median()","Obtiene la mediana."],
          ["s.quantile([0.25, 0.5, 0.75])","Devuelve los tres cuartiles. Por defecto usa interpolación lineal."])
      ], example('Comparar dos medidas de centro', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
print(area.mean(), area.median())`, 'Última superficie', ['140','500'])),
      lesson('dispersion','Dispersión y distribución normal',[
        "La **desviación estándar** expresa cuánto se dispersan los valores respecto a la media, en la misma unidad que los datos. La **varianza** mide esa dispersión en unidades al cuadrado.",
        steps(
          "**Centra.** Resta la media a cada observación para obtener su desviación.",
          "**Agrega.** Eleva cada desviación al cuadrado y suma. Para la varianza muestral de pandas, divide entre `n − 1`.",
          "**Recupera la unidad.** Toma la raíz cuadrada. Pasas de una varianza en m⁴ a una desviación estándar en m²."
        ),
        library("pandas",
          ["area.std()","Calcula la desviación estándar muestral con el divisor n − 1. Con menos de dos datos válidos no hay estimación muestral."]
        ),
        "En una **distribución normal**, los intervalos de una, dos y tres desviaciones alrededor de la media contienen aproximadamente el 68 %, 95 % y 99,7 % de la probabilidad. Una serie real asimétrica puede tener proporciones muy distintas."
      ], example('Calcular el área central de una normal', `from statistics import NormalDist
normal = NormalDist(100, 20)
k = «valor»
print(round(100 * (normal.cdf(100 + k*20) - normal.cdf(100 - k*20)), 2), "%")`, 'Distancia en desviaciones', ['1','2','3'])),
      lesson('probabilidad','Probabilidad y condiciones',[
        "La **probabilidad** expresa la posibilidad de un suceso en una escala de 0 a 1. Cuando todos los resultados son equiprobables, se calcula dividiendo los casos favorables entre los posibles.",
        "La **probabilidad condicionada** restringe la población de referencia a los casos que cumplen una condición. Se escribe P(A | B) y equivale a P(A ∩ B) / P(B), siempre que P(B) sea positiva. Si los sucesos son independientes, conocer B conserva la probabilidad de A.",
        library("pandas", ["a[b].mean()","Para dos Series booleanas con el mismo índice, selecciona los casos donde b es verdadera y calcula la proporción que también cumple a. El grupo debe contener observaciones."])
      ], example('Proporción de viviendas con tres habitaciones o más', `import pandas as pd
df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, 4]})
grupo = df.loc[df["m2"] >= «valor»]
print((grupo["hab"] >= 3).mean())`, 'Superficie mínima', ['60','100','120']))
    ]
  },
  {
    id:'eda', number:'03', short:'Análisis exploratorio', title:'Análisis exploratorio de datos',
    description:'Lee un resumen estadístico, explora relaciones y decide qué hacer con un valor atípico.',
    sections:[
      lesson('inspeccion','Un primer vistazo',[
        "El **análisis exploratorio de datos** estudia la estructura, la calidad y los patrones de una muestra antes de modelarla. La inspección inicial identifica la unidad de observación, los tipos de las columnas, las ausencias y los duplicados.",
        library("pandas",
          ["df.head()","Devuelve las primeras cinco filas por defecto. Úsalas para identificar qué representa una observación."],
          ["df.info()","Imprime un informe de estructura, tipos y, para esta tabla, recuentos de valores presentes."],
          ["df.isna().sum()","isna() marca las ausencias. sum() suma las marcas de cada columna para contarlas."],
          ["df.describe()","Produce los estadísticos descriptivos de las columnas numéricas de esta muestra."]
        ),
        "**Lee las magnitudes.** `2.5e+02` significa 250. Un identificador como `geoname_id` puede aparecer en el resumen si se almacena como número, aunque carezca de sentido interpretar su media."
      ], example('Inspeccionar una tabla con una ausencia', `import pandas as pd
df = pd.DataFrame({"m2": [60, None, 80]})
print(«valor»)`, 'Consulta', ['df.head()', 'df.isna().sum()', 'df.dtypes'])),
      lesson('describe','Las ocho filas de df.describe()',[
        "`DataFrame.describe()` genera un **resumen por columna**. En columnas numéricas cuenta los datos presentes y calcula el centro, la dispersión, los extremos y los percentiles. Las ausencias se excluyen de estos cálculos. Las columnas de texto tienen otro resumen con frecuencia y categorías.",
        steps(
          "**¿Cuántas medidas hay?** `count` cuenta los valores presentes. Un recuento de cuatro entre cinco viviendas indica una ausencia.",
          "**¿Dónde está el centro?** `mean` es el promedio y `50%` es la mediana. Pueden reaccionar de forma distinta a una casa enorme.",
          "**¿Cuánto varían?** `std` mide dispersión muestral y los cuartiles `25%` y `75%` delimitan la zona central.",
          "**¿Hasta dónde llegan?** `min` y `max` son las dos superficies extremas observadas."
        ),
        library("pandas",
          ["area.describe().round(2)","describe() genera el resumen. round(2) devuelve sus cifras redondeadas para leerlas."],
          ["area.iloc[-1] = 1500","El selector posicional iloc permite cambiar la última superficie. Repite el resumen para observar el efecto."]
        ),
        "La tabla recoge el resumen inicial de las **cinco viviendas**. En el ejemplo puedes variar la última superficie y comparar la salida con esta referencia."
      ],{table:{
        columns:['Fila','Superficie','Habitaciones','Cómo leer la superficie'],
        rows:[['count','5','5','Hay cinco observaciones válidas.'],['mean','100','2,6','El promedio es de 100 m².'],['std','31,62','1,14','La desviación muestral es de 31,62 m².'],['min','60','1','La casa más pequeña mide 60 m².'],['25%','80','2','El primer cuartil está en 80 m².'],['50%','100','3','El valor central es 100 m².'],['75%','120','3','El tercer cuartil está en 120 m².'],['max','140','4','La casa más grande mide 140 m².']]
      }, ...example('Cambiar una observación y leer el resumen', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
print(area.describe().round(2))`, 'Última superficie', ['140','500','1500'])}),
      lesson('correlacion','Relaciones y correlación',[
        "La **correlación de Pearson** mide asociación lineal. Un coeficiente próximo a +1 indica que las variables crecen juntas sobre una recta. Cerca de −1 la relación es decreciente. Una curva también puede producir un valor próximo a cero.",
        steps(
          "**Lee una casilla cruzada.** Cada casilla resume la asociación entre un par de variables. La matriz es simétrica.",
          "**Comprueba la diagonal.** Cada variable con variación tiene correlación 1 consigo misma. Para una columna constante el coeficiente queda indefinido.",
          "**Mira las observaciones.** Un gráfico de dispersión permite ver si un solo punto domina el resultado. **Correlación no implica causalidad.**"
        ),
        library("pandas",
          ["df.corr(numeric_only=True)","Calcula por defecto la correlación de Pearson para cada par de columnas numéricas usando observaciones disponibles para ambas."]
        ),
        library("seaborn · en un notebook",
          ["sns.heatmap(matriz, annot=True, vmin=-1, vmax=1)","Dibuja la matriz con los valores escritos en las casillas. Fijar los límites de color permite comparar varias matrices con la misma escala."]
        )
      ], example('Mover un punto y medir la asociación', `import pandas as pd
df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, «valor»]})
print(df.corr().round(2))`, 'Habitaciones de la última vivienda', ['4','1','6'])),
      lesson('atipicos','Valores atípicos, z-score e IQR',[
        "Un **valor atípico** es una observación alejada del patrón del resto de la muestra. El **z-score** expresa la distancia a la media en desviaciones estándar. Su signo indica de qué lado de la media cae el dato. El **rango intercuartílico (IQR)** mide la amplitud del 50 % central.",
        steps(
          "**Calcula la distancia.** `z = (x − media) / std` requiere una desviación positiva. Un umbral de |z| > 2 marca las observaciones a más de dos desviaciones de la media.",
          "**Contrasta con los cuartiles.** IQR = Q3 − Q1. Busca valores fuera de [Q1 − 1,5 × IQR, Q3 + 1,5 × IQR]. Este criterio es más resistente a un extremo que desplaza la media.",
          "**Investiga la causa.** Una venta negativa puede ser una devolución. Un pico en Black Friday puede ser demanda real. Documenta el motivo antes de corregir, conservar o excluir el registro."
        ),
        library("pandas",
          ["ventas.quantile([0.25, 0.75])","Obtiene los cuartiles que delimitan el 50 % central. Su diferencia es el IQR."],
          ["z.abs() > 2","abs() convierte la distancia estandarizada a valor absoluto. La máscara detecta extremos a ambos lados de la media."]
        )
      ], example('Situar una venta respecto a su referencia', `media, desviacion = 100, 20
venta = «valor»
print((venta - media) / desviacion)`, 'Venta observada', ['160','100','40']))
    ]
  },
  linearChapter,
  logisticChapter,
  extraChapter
]
