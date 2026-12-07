import {extraChapter} from './extra.js'
import {linearChapter,logisticChapter} from './regressionChapters.js'
import {pythonChapter} from './python.js'
import {distributionBins,distributionSample,example} from './example.js'

const steps = (...items) => ({kind: "steps", items})
const library = (name, ...entries) => ({kind: "library", name, entries})
const lesson = (id, title, theory, more = {}) => ({ id, title, theory, ...more })
const formula = (expression, description) => ({kind: 'formula', expression, description})
const sources = (...links) => ({kind: 'sources', links})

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
    description:'Resume datos, cuantifica la incertidumbre y consulta las matemáticas que hay detrás de los modelos.',
    sections:[
      lesson('muestra','Población, muestra y variables',[
        "La **población** es el conjunto de unidades sobre el que quieres sacar conclusiones. Una **muestra** es el subconjunto que observas. La **unidad de observación** indica qué representa una fila. El modo de selección determina qué grupos quedan representados y qué sesgos pueden aparecer.",
        "Una **variable** registra una propiedad de cada unidad. Las categóricas identifican grupos, las discretas toman valores contables y las continuas representan medidas. Un identificador numérico también puede ser una etiqueta."
      ], example('Contar observaciones y categorías', `barrios = ["Norte", "Sur", "Norte"]
print(len(barrios), len(set(barrios)))`)),
      lesson('centro','Media, mediana, moda y percentiles',[
        "La **media** suma los valores y divide entre su número. La **mediana** es el valor central al ordenar los datos. Si hay dos centrales, se promedian. Un extremo puede cambiar mucho la media mientras la mediana se mantiene estable. La **moda** es el valor más frecuente. Puede haber varias y también sirve para categorías, como el barrio más frecuente.",
        "El **percentil** p marca aproximadamente el valor por debajo del que queda el p % de los datos. El percentil 90 de un tiempo de espera ayuda a describir la cola que la media puede ocultar. Q1, Q2 y Q3 son los percentiles 25, 50 y 75, y Q2 coincide con la mediana. Un percentil puede caer entre dos valores observados. El método de cálculo importa en muestras pequeñas.",
        library("pandas · Series",
          ["s.mean() / s.median()","Calculan la media y la mediana de los valores presentes."],
          ["s.mode()","Devuelve todos los valores empatados en la frecuencia máxima."],
          ["s.quantile([0.25, 0.5, 0.75, 0.9])","Devuelve los cuartiles y el percentil 90. Por defecto usa interpolación lineal."])
      ], example('Comparar dos medidas de centro', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
print(area.mean(), area.median())`, 'Última superficie', ['140','500'])),
      lesson('dispersion','Varianza, desviación típica e IQR',[
        "La **varianza** resume las distancias cuadráticas a la media. Si los datos son toda la población, divides la suma de esas distancias entre N. Para estimar la varianza poblacional desde una muestra aleatoria, se usa n − 1.",
        formula('s² = Σ(xᵢ − x̄)² / (n − 1)     ·     s = √s²', 'La desviación típica o estándar s recupera la unidad de los datos. Para una superficie, la varianza se expresa en m⁴ y la desviación en m².'),
        "El **rango intercuartílico** o **IQR = Q3 − Q1** mide la amplitud del 50 % central. Combina media con desviación típica cuando quieras describir datos aproximadamente simétricos. Combina mediana con IQR cuando haya colas largas o valores extremos. La regla de 1,5 × IQR señala posibles atípicos (outliers) para investigar en el capítulo 03.",
        library("pandas",
          ["s.var() / s.std()","Usan n − 1 por defecto y requieren al menos dos datos válidos. Con ddof=0 usan el número de valores válidos como divisor."],
          ["s.quantile(0.75) - s.quantile(0.25)","Calcula el IQR en la unidad original."])
      ], example('Comparar desviación típica e IQR ante un extremo', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
q1, q3 = area.quantile([0.25, 0.75])
print("Desviación muestral:", round(area.std(), 2), "m²")
print("IQR:", q3 - q1, "m²")`, 'Última superficie', ['140','500'])),
      lesson('probabilidad','Probabilidad y condiciones',[
        "La **probabilidad** expresa la posibilidad de un suceso en una escala de 0 a 1. Cuando todos los resultados son equiprobables, se calcula dividiendo los casos favorables entre los posibles.",
        library('Reglas básicas',
          ['P(Aᶜ) = 1 − P(A)', 'Complemento. Sirve, por ejemplo, para calcular la probabilidad de que ocurra al menos un éxito a partir de la probabilidad de cero éxitos.'],
          ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'Unión. Resta los casos comunes para contarlos una sola vez.'],
          ['P(A | B) = P(A ∩ B) / P(B)', 'Probabilidad condicionada. El denominador pasa a ser B y debe tener probabilidad positiva.'],
          ['P(A ∩ B) = P(A) × P(B)', 'Esta igualdad caracteriza la independencia. Si P(B) > 0, equivale a que observar B conserva la probabilidad de A.']),
        library("pandas", ["a[b].mean()","Para dos Series booleanas con el mismo índice, selecciona los casos donde b es verdadera y calcula la proporción que también cumple a. El grupo debe contener observaciones."])
      ], example('Proporción de viviendas con tres habitaciones o más', `import pandas as pd
df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, 4]})
grupo = df.loc[df["m2"] >= «valor»]
print((grupo["hab"] >= 3).mean())`, 'Superficie mínima', ['60','100','120'])),
      lesson('bayes','Teorema de Bayes y tasa base',[
        'El **teorema de Bayes** permite pasar de P(B | A) a P(A | B). Parte de la probabilidad previa de A y la actualiza con lo probable que resulta observar B.',
        formula('P(A | B) = P(B | A) × P(A) / P(B)', 'Si P(B) > 0, el denominador puede calcularse como P(B | A) × P(A) + P(B | Aᶜ) × P(Aᶜ). Incluye todas las formas de observar B.'),
        'Supón que 100 de 10 000 anuncios son duplicados. Un detector marca el 90 % de los duplicados y el 5 % de los demás. Produce 90 alertas acertadas y 495 falsas. Entre las 585 alertas, unas **15 de cada 100** corresponden a duplicados. La tasa base del 1 % explica por qué las alertas falsas siguen siendo frecuentes.'
      ], example('Recalcular la probabilidad de un duplicado tras una alerta', `previa = «valor»
sensibilidad = 0.90
falsos_positivos = 0.05
alerta = sensibilidad * previa + falsos_positivos * (1 - previa)
print(f"P(duplicado | alerta) = {sensibilidad * previa / alerta:.1%}")`, 'Proporción de duplicados', [['1 %','0.01'], ['5 %','0.05'], ['20 %','0.20']])),
      lesson('distribuciones','Variables aleatorias, esperanza y distribuciones',[
        'Una **variable aleatoria** asigna un número a cada resultado. Puede ser **discreta**, como el número de visitas, o **continua**, como su duración. Una distribución discreta asigna probabilidades a valores concretos. En una continua, las probabilidades se obtienen como áreas de intervalos bajo la densidad.',
        formula('E[X] = Σ x × P(X = x)', 'La esperanza es el promedio teórico ponderado por la probabilidad. Para una variable continua con densidad, se usa la integral ∫ x f(x) dx. Con un 30 % de probabilidad de recibir 10 visitas y un 70 % de recibir 0, la esperanza es 3.'),
        library('Cuándo usar cada distribución',
          ['Normal(μ, σ²)', 'Modelo continuo y simétrico con media μ y desviación típica σ. Una normal contiene alrededor del 68 %, 95 % y 99,7 % de su probabilidad a una, dos y tres desviaciones de la media.'],
          ['Binomial(n, p)', 'Cuenta éxitos en n ensayos independientes con la misma probabilidad p. Su esperanza es n × p. Ejemplo: cuántos usuarios convierten de entre 100 con una misma tasa de conversión.'],
          ['Poisson(λ)', 'Cuenta sucesos en un intervalo fijo cuando son independientes y la tasa es aproximadamente constante. λ es el recuento esperado por intervalo y también su varianza. Ejemplo: llegadas por hora durante una franja estable.']),
        'Compara el modelo con los datos que lo motivan. Una mezcla de barrios puede dar dos picos y las llegadas en hora punta pueden exigir una tasa distinta de la usada durante la madrugada.'
      ], example('Calcular el área central de una normal', `from statistics import NormalDist
normal = NormalDist(100, 20)
k = «valor»
print(round(100 * (normal.cdf(100 + k*20) - normal.cdf(100 - k*20)), 2), "%")`, 'Distancia en desviaciones', ['1','2','3'])),
      lesson('inferencia','Teorema central del límite e intervalos de confianza',[
        'La **inferencia estadística** usa una muestra para estimar algo de una población. Si observas solo anuncios de un portal, el alcance de tu estimación depende de a quién representa esa fuente. Una muestra mayor reduce el error aleatorio, pero puede conservar el sesgo de selección.',
        'El **teorema central del límite (TCL)** explica por qué las medias de muestras grandes de observaciones independientes e idénticamente distribuidas, con varianza finita, tienen una distribución aproximadamente normal. La aproximación describe la media muestral. Si los datos tienen colas largas o mucha asimetría, puede hacer falta una muestra mayor.',
        formula('Error estándar de la media ≈ s / √n', 'El error estándar mide cuánto variaría la estimación entre muestras comparables. La desviación s mide cuánto varían las observaciones individuales.'),
        formula('IC del 95 % para la media = x̄ ± t × s / √n', 'Usa el cuantil 97,5 % de Student con n − 1 grados de libertad. El intervalo es exacto para una muestra independiente de una población normal y puede ser aproximado con muestras grandes.'),
        'Un **intervalo de confianza del 95 %** se construye con un método que, al repetir el muestreo en las mismas condiciones, incluiría la media poblacional en el 95 % de los intervalos.'
      ], example('Estimar la media y su intervalo con Student', `import numpy as np
from scipy.stats import t

area = np.array([60, 80, 100, 120, 140])
n = len(area)
media = area.mean()
error = area.std(ddof=1) / np.sqrt(n)
limites = t.interval(0.95, df=n - 1, loc=media, scale=error)
print(f"Media: {media:.1f} m²")
print(f"IC del 95 %: [{limites[0]:.1f}, {limites[1]:.1f}] m²")`)),
      lesson('contrastes','Contrastes, p-value y errores tipo I y II',[
        'Un **contraste de hipótesis** compara un resultado observado con lo que sería esperable bajo una **hipótesis nula H₀**, como la igualdad de las tasas de contacto de dos fichas de vivienda. La **hipótesis alternativa H₁** expresa la diferencia que quieres detectar.',
        'El **p-value** o **valor p** mide, suponiendo H₀ y los supuestos del contraste, la probabilidad de obtener un estadístico tan extremo como el observado o más. Si p ≤ α, la regla rechaza H₀ al nivel α fijado de antemano. Informa también la dirección del efecto, su tamaño y un intervalo adecuado. Una diferencia pequeña puede generar un p-value bajo con muchos datos.',
        library('Errores de decisión',
          ['Tipo I · α', 'Rechazar H₀ cuando es cierta. El nivel α fija un límite a la probabilidad de este error bajo los supuestos del contraste.'],
          ['Tipo II · β', 'No rechazar H₀ ante un efecto real de un tamaño dado. La potencia, 1 − β, aumenta generalmente con el tamaño muestral para un efecto fijo.'])
      ]),
      lesson('bootstrap-ab','Bootstrap y experimentos A/B',[
        'El **bootstrap** extrae muchas muestras del mismo tamaño **con reemplazo** de los datos observados. Recalculas en cada una un estadístico, como la mediana, y usas su distribución para aproximar su incertidumbre. Para un intervalo percentil del 95 % tomas los percentiles 2,5 y 97,5 de esas réplicas. Si las filas están agrupadas o dependen del tiempo, el remuestreo debe respetar dicha estructura.',
        steps(
          '**Diseña el experimento A/B.** Asigna al azar usuarios a control y variante. Fija antes de empezar la métrica principal, el efecto mínimo que interesa detectar, el tamaño muestral o la duración y la regla de decisión.',
          '**Cuida la unidad experimental.** Si un usuario abre cinco anuncios, puede aportar una observación agregada al análisis. Mantén su variante fija y comprueba que las pérdidas de datos o cruces entre grupos sean compatibles con el diseño.',
          '**Comunica el efecto.** Pasar del 10 % al 12 % de conversión son 2 puntos porcentuales y un 20 % de incremento relativo. Acompaña la diferencia de un intervalo y considera su impacto práctico antes de decidir. Evita detener la prueba al primer p-value bajo salvo que el diseño sea secuencial.'
        ),
        'En el ejemplo, cada posición de los vectores representa a un usuario independiente y cada grupo se remuestrea por separado. El intervalo bootstrap estima la incertidumbre de la diferencia. El contraste exacto de Fisher usa los recuentos de conversiones y devuelve un p-value bilateral para la igualdad de las tasas.'
      ], example('Estimar la diferencia de conversión A/B con bootstrap', `import numpy as np
from scipy.stats import fisher_exact

rng = np.random.default_rng(42)
a = np.repeat([1, 0], [20, 80])
b = np.repeat([1, 0], [30, 70])
tasas_a = rng.choice(a, size=(5000, a.size)).mean(axis=1)
tasas_b = rng.choice(b, size=(5000, b.size)).mean(axis=1)
inferior, superior = np.quantile(tasas_b - tasas_a, [0.025, 0.975])
tabla = [[a.sum(), a.size - a.sum()], [b.sum(), b.size - b.sum()]]
print(f"Diferencia B − A: {100 * (b.mean() - a.mean()):.1f} pp")
print(f"IC bootstrap del 95 %: [{100 * inferior:.1f}, {100 * superior:.1f}] pp")
print(f"p-value de Fisher: {fisher_exact(tabla).pvalue:.3f}")`)),
      lesson('vectores','Vectores, normas, distancias y similitud coseno',[
        'Un **vector** representa una observación con una coordenada por característica. El orden, las unidades y la escala de esas características determinan el significado de las operaciones.',
        library('Geometría de vectores',
          ['‖x‖₁ = Σ |xᵢ|', 'La norma L1 suma las magnitudes de las componentes.'],
          ['‖x‖₂ = √Σ xᵢ²', 'La norma L2 es la longitud euclídea.'],
          ['x · y = Σ xᵢyᵢ', 'El producto escalar combina componentes de la misma posición. En una regresión, w · x suma la contribución de cada característica.'],
          ['d(x, y) = ‖x − y‖₂', 'Distancia euclídea. Si mezclas euros con metros cuadrados, la escala puede dominar la comparación. Valora estandarizar según el uso.'],
          ['cos(x, y) = (x · y) / (‖x‖₂ ‖y‖₂)', 'Similitud coseno. Compara orientación, va de −1 a 1 y requiere dos vectores de norma positiva. Dos vectores proporcionales con el mismo sentido tienen similitud 1.'])
      ], example('Comparar distancia y similitud en dos vectores proporcionales', `import numpy as np

x, y = np.array([1, 2]), np.array([2, 4])
print("Producto escalar:", x @ y)
print("Distancia:", np.linalg.norm(x - y))
print("Similitud coseno:", (x @ y) / (np.linalg.norm(x) * np.linalg.norm(y)))`)),
      lesson('matrices','Matrices, productos, transpuesta, inversa y rango',[
        'Una **matriz** ordena valores por filas y columnas. En un conjunto de datos X de forma (n, p), las n filas representan observaciones y las p columnas representan características. La suma y la resta operan elemento a elemento entre matrices de la misma forma.',
        library('Operaciones de consulta',
          ['A @ B', 'Producto matricial. Una matriz (m, n) por otra (n, p) da una matriz (m, p). Cada entrada es el producto escalar de una fila de A y una columna de B. En NumPy A * B multiplica elemento a elemento.'],
          ['A.T', 'Transpuesta. Intercambia filas y columnas. Una matriz (m, n) pasa a ser (n, m).'],
          ['A⁻¹', 'Inversa. Existe si A es cuadrada y de rango completo. Satisface A @ A⁻¹ = I. Para resolver Ax = b, usa np.linalg.solve(A, b) con una matriz cuadrada invertible.'],
          ['np.linalg.matrix_rank(A)', 'El rango cuenta dimensiones linealmente independientes. Dos columnas proporcionales aportan una sola dirección y pueden impedir estimar coeficientes únicos.']),
        'Comprueba las formas antes de multiplicar. X de forma (n, p) por w de longitud p produce un valor por observación.'
      ]),
      lesson('pca-svd','Transformaciones lineales, autovectores, PCA y SVD',[
        'Una **transformación lineal** conserva sumas y multiplicación por escalares. Una matriz A la representa como x ↦ Ax. Una rotación, un cambio de escala y una proyección por el origen son ejemplos.',
        formula('Av = λv, con v ≠ 0', 'Un autovector v conserva su dirección bajo la transformación, salvo un posible cambio de sentido o que el resultado sea cero. λ es su autovalor.'),
        'El **análisis de componentes principales (PCA)** centra las características y busca direcciones ortogonales que expliquen la mayor varianza posible. La primera explica la mayor varianza, la segunda la mayor que queda en una dirección ortogonal y así sucesivamente. Los autovectores de la matriz de covarianza dan las direcciones y los autovalores cuantifican la varianza que explica cada una.',
        'La **descomposición en valores singulares (SVD)** factoriza una matriz, incluso rectangular, como X = UΣVᵀ. Si X está centrada, las columnas de V dan las direcciones principales del PCA. Para conservar k componentes, proyecta los datos centrados sobre las primeras k direcciones.',
        'Considera estandarizar cuando las unidades o escalas sean distintas. Si el PCA forma parte de un modelo, aprende el centrado, el escalado y las componentes con los datos de entrenamiento de cada partición.'
      ], example('Medir cuánta varianza conserva la primera componente', `import numpy as np

X = np.array([[60, 1], [80, 2], [100, 3], [120, 3], [140, 4]])
X = (X - X.mean(axis=0)) / X.std(axis=0, ddof=1)
_, valores, vt = np.linalg.svd(X, full_matrices=False)
fraccion = valores[0]**2 / np.sum(valores**2)
print(f"Varianza explicada por la primera componente: {fraccion:.1%}")
print("Forma después de proyectar:", (X @ vt[:1].T).shape)`)),
      lesson('gradiente','Funciones, derivadas parciales y gradientes',[
        'Una **función** asigna una salida a cada entrada. La pendiente entre dos puntos mide el cambio medio de la salida por unidad de entrada. La **derivada** es el límite de esa pendiente al acercar ambos puntos y describe el cambio local. Para f(x) = x², f′(x) = 2x y en x = 3 la pendiente es 6.',
        'Una **derivada parcial** varía una coordenada y mantiene las demás fijas. El **gradiente** reúne todas las derivadas parciales y apunta hacia el mayor aumento local de una función diferenciable en la geometría euclídea.',
        formula('f(x, y) = x² + 3y²     →     ∇f(x, y) = (2x, 6y)', 'En (2, 1), un cambio pequeño en y tiene más efecto sobre f que el mismo cambio en x. La regla de la cadena permite seguir ese efecto a través de funciones compuestas.')
      ]),
      lesson('optimizacion','Pérdida, descenso del gradiente y regularización',[
        'La **función de pérdida** penaliza el error de una predicción. Al entrenar se minimiza un objetivo que suele promediar esas pérdidas. El error cuadrático penaliza especialmente las desviaciones grandes en regresión. La entropía cruzada penaliza las probabilidades bajas asignadas a la clase observada.',
        formula('θ ← θ − η ∇J(θ)', 'El descenso del gradiente actualiza los parámetros θ en sentido opuesto al gradiente del objetivo J. La tasa de aprendizaje η controla el tamaño del paso.'),
        'Un **learning rate** pequeño puede hacer lento el aprendizaje. Uno grande puede cruzar el mínimo repetidamente o hacer crecer la pérdida. Sigue la pérdida de entrenamiento y la métrica de validación mientras ajustas el modelo.',
        'La **regularización** añade una penalización al objetivo. L2 añade λ Σ wⱼ² y favorece pesos pequeños. L1 añade λ Σ |wⱼ| y puede llevar algunos pesos a cero. λ controla la intensidad y se elige con validación.'
      ], example('Ver cómo la tasa de aprendizaje cambia los pasos', `peso = 0.0
tasa = «valor»
for paso in range(1, 7):
    gradiente = 2 * (peso - 3)
    peso -= tasa * gradiente
    print(f"Paso {paso}: peso = {peso:.2f}, pérdida = {(peso - 3)**2:.2f}")`, 'Tasa de aprendizaje', ['0.05','0.25','1.1'])),
      lesson('bibliografia','Bibliografía y material de referencia',[
        'En **Mathematics for Machine Learning**, los capítulos 2 a 5 desarrollan álgebra lineal, geometría, descomposiciones y cálculo vectorial. Los capítulos 6 y 7 tratan probabilidad y optimización y el capítulo 10 aplica estas herramientas a PCA. **OpenIntro Statistics** amplía la estadística descriptiva, el muestreo y la inferencia.',
        sources(
          ['Deisenroth, Faisal y Ong (2020). Mathematics for Machine Learning. Cambridge University Press.','https://mml-book.github.io/'],
          ['OpenIntro Statistics · libro y materiales de práctica','https://www.openintro.org/book/os/'])
      ])
    ]
  },
  {
    id:'eda', number:'03', short:'Análisis exploratorio', title:'Análisis exploratorio de datos',
    description:'Inspecciona la calidad de una muestra, visualiza sus patrones y prepara una evaluación fiable.',
    sections:[
      lesson('inspeccion','Un primer vistazo',[
        "El **análisis exploratorio de datos (EDA)** estudia la estructura, la calidad y los patrones de una muestra. Antes de calcular métricas, comprueba qué representa una fila, en qué unidades se registran las medidas y qué población y periodo cubren los datos.",
        library("pandas",
          ["df.head()","Devuelve las primeras cinco filas por defecto. Úsalas para identificar qué representa una observación."],
          ["df.info()","Imprime un informe de estructura, tipos y, para esta tabla, recuentos de valores presentes."],
          ["df.isna().mean()","Calcula la proporción de ausencias por columna. Compárala también entre barrios o periodos para detectar patrones."],
          ["df.duplicated(subset=['id_anuncio']).sum()","Cuenta las apariciones adicionales de un identificador. Comprueba si son cargas duplicadas o versiones de un mismo anuncio."],
          ["df['barrio'].value_counts(dropna=False)","Cuenta las observaciones por categoría e incluye las ausencias."]
        ),
        "**Lee las magnitudes.** `2.5e+02` significa 250. Un identificador numérico como `geoname_id` etiqueta una zona. Resúmelo con recuentos de categorías, como harías si estuviera almacenado como texto. Comprueba rangos de dominio, como superficies mayores que cero."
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
      lesson('distribucion-eda','Distribuciones, asimetría, histogramas y boxplots',[
        'Empieza por la **distribución empírica** de cada variable numérica. El **histograma** agrupa valores en intervalos y muestra dónde se concentran los datos. Cambia el ancho de los intervalos si sospechas que una elección particular esconde picos o crea una forma engañosa. Para comparar grupos, usa los mismos cortes y considera proporciones si tienen tamaños distintos.',
        'Describe la **asimetría** mirando hacia dónde se prolonga la cola. En precios de vivienda, unas pocas casas muy caras suelen alargar la cola derecha y llevar la media por encima de la mediana. Con una cola izquierda puede ocurrir lo contrario. Examina también si aparecen varios picos y prueba a separar los datos por barrio, tipo de vivienda o periodo.',
        'El **boxplot** resume la mediana y el rango entre Q1 y Q3. Con la convención de Tukey, los bigotes llegan a las observaciones extremas que todavía caen dentro de los límites de 1,5 × IQR. Los puntos fuera se dibujan por separado. Es útil para comparar grupos, mientras que el histograma permite ver picos y huecos.',
        library('seaborn · en un notebook',
          ['sns.histplot(data=df, x="m2", binwidth=30)', 'Agrupa las superficies en intervalos de 30 m².'],
          ['sns.boxplot(data=df, x="m2", y="barrio")', 'Compara la mediana, la dispersión y los posibles atípicos entre barrios.']),
        'Cambia la última superficie y sigue la misma observación en los dos gráficos. Fíjate en cuánto cambia la cola y en cuánto cambia la caja central.'
      ], example('Cambiar la última superficie y comparar ambos gráficos', `import numpy as np
import pandas as pd

area = pd.Series(${JSON.stringify(distributionSample)} + [«valor»])
frecuencias, bordes = np.histogram(area, bins=${JSON.stringify(distributionBins)})
q1, mediana, q3 = area.quantile([0.25, 0.5, 0.75])
iqr = q3 - q1
atipicas = area[(area < q1 - 1.5 * iqr) | (area > q3 + 1.5 * iqr)]
for inicio, fin, cantidad in zip(bordes[:-1], bordes[1:], frecuencias):
    print(f"{inicio}–{fin} m²: {cantidad} vivienda(s)")
print(f"Q1: {q1:g} · mediana: {mediana:g} · Q3: {q3:g} m²")
print("Posibles atípicos:", atipicas.tolist())`, 'Última superficie', ['120','180','240'])),
      lesson('correlacion','Relaciones, covarianza y correlación',[
        "La **covarianza** promedia los productos de las desviaciones de dos variables respecto a sus medias. Suele ser positiva cuando observaciones por encima de la media de una variable también quedan por encima de la otra. Su magnitud depende de las unidades.",
        formula('Cov(X, Y) = Σ(xᵢ − x̄)(yᵢ − ȳ) / (n − 1)     ·     r = Cov(X, Y) / (sₓsᵧ)', 'La fórmula usa n observaciones emparejadas y sus desviaciones muestrales. Pearson normaliza la covarianza y elimina las unidades.'),
        "La **correlación de Pearson** mide asociación lineal. Un coeficiente próximo a +1 indica que las variables crecen juntas sobre una recta. Cerca de −1 la relación es decreciente. Una curva también puede producir un valor próximo a cero.",
        steps(
          "**Lee una casilla cruzada.** Cada casilla resume la asociación entre un par de variables. La matriz es simétrica.",
          "**Comprueba la diagonal.** Cada variable con variación tiene correlación 1 consigo misma. Para una columna constante el coeficiente queda indefinido.",
          "**Mira las observaciones.** Un gráfico de dispersión permite ver si un solo punto domina el resultado. **Correlación no implica causalidad.**"
        ),
        library("pandas",
          ["df.cov(numeric_only=True)","Calcula la covarianza muestral entre pares de columnas numéricas. La diagonal contiene las varianzas."],
          ["df.corr(numeric_only=True)","Calcula la correlación de Pearson usando las observaciones disponibles para cada par. Las casillas pueden basarse en tamaños de muestra diferentes."],
          ["df.corr(method='spearman', numeric_only=True)","Usa rangos. Captura tendencias crecientes o decrecientes que pueden seguir una curva monótona."]
        ),
        library("seaborn · en un notebook",
          ["sns.heatmap(matriz, annot=True, vmin=-1, vmax=1)","Dibuja la matriz con los valores escritos en las casillas. Fijar los límites de color permite comparar varias matrices con la misma escala."]
        )
      ], example('Mover un punto y medir la asociación', `import pandas as pd
df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, «valor»]})
print("Covarianza:", round(df["m2"].cov(df["hab"]), 2))
print("Pearson:", round(df["m2"].corr(df["hab"]), 2))
print("Spearman:", round(df["m2"].corr(df["hab"], method="spearman"), 2))`, 'Habitaciones de la última vivienda', ['4','1','6'])),
      lesson('atipicos','Valores atípicos, z-score e IQR',[
        "Un **valor atípico** es una observación alejada del patrón del resto de la muestra. El **z-score** expresa la distancia a la media en desviaciones estándar. Su signo indica de qué lado de la media cae el dato. El **rango intercuartílico (IQR)** mide la amplitud del 50 % central.",
        steps(
          "**Calcula la distancia.** `z = (x − media) / std` requiere una desviación positiva. Un umbral de |z| > 2 sirve como señal exploratoria. En muestras pequeñas, distribuciones asimétricas o datos con extremos, tanto la media como la desviación pueden distorsionar el z-score.",
          "**Contrasta con los cuartiles.** Busca valores fuera de [Q1 − 1,5 × IQR, Q3 + 1,5 × IQR]. Este criterio es más resistente a un extremo que desplaza la media. En grupos pequeños o con muchos empates, revisa las observaciones y el contexto con especial atención.",
          "**Investiga la causa.** Una vivienda de 1500 m² puede ser una mansión, un edificio entero o un error de unidades. Comprueba el dato original y si la fila pertenece a la población de interés. Documenta la decisión y, si afecta al resultado, compara las conclusiones con y sin ese registro."
        ),
        library("pandas",
          ["ventas.quantile([0.25, 0.75])","Obtiene los cuartiles que delimitan el 50 % central. Su diferencia es el IQR."],
          ["z.abs() > 2","abs() convierte la distancia estandarizada a valor absoluto. La máscara detecta extremos a ambos lados de la media."]
        )
      ], example('Situar una venta respecto a su referencia', `media, desviacion = 100, 20
venta = «valor»
print((venta - media) / desviacion)`, 'Venta observada', ['160','100','40'])),
      lesson('evaluacion','Evaluación de modelos: métricas, umbrales y validación',[
        'Lo que descubras en el EDA ayuda a decidir cómo medir el rendimiento. Si quieres predecir precios, piensa cuánto cuesta equivocarse y si los errores grandes merecen más peso. Si quieres detectar anuncios duplicados, decide cuánto cuesta revisar una falsa alerta o dejar pasar un duplicado.',
        library('Regresión',
          ['MAE = media(|y − ŷ|)', 'Error absoluto medio, en la unidad del objetivo. Para precios se lee directamente en euros.'],
          ['MSE = media((y − ŷ)²)', 'Error cuadrático medio, en unidades al cuadrado. Da más peso a los errores grandes.'],
          ['RMSE = √MSE', 'Raíz del error cuadrático medio, en la unidad del objetivo. Conserva la penalización de errores grandes.'],
          ['R² = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²', 'Compara el error cuadrático con el de predecir la media del conjunto evaluado. Vale 1 para predicciones perfectas y puede ser negativo. La fórmula requiere variación en el objetivo.']),
        library('Clasificación binaria',
          ['Precision = VP / (VP + FP)', 'De las alertas emitidas, qué proporción corresponde a duplicados reales.'],
          ['Recall = VP / (VP + FN)', 'De los duplicados reales, qué proporción detectas. También se llama sensibilidad o exhaustividad.'],
          ['F1 = 2 × precision × recall / (precision + recall)', 'Media armónica de precision y recall. Un valor bajo en cualquiera de las dos limita esta métrica.'],
          ['ROC-AUC', 'Área bajo la curva de sensibilidad frente a tasa de falsos positivos para distintos umbrales. Mide cuánto separan las puntuaciones ambas clases. Si los positivos son raros, revisa también precision y recall para el volumen de alertas que puedes asumir.']),
        'VP, FP y FN son verdaderos positivos, falsos positivos y falsos negativos. Comprueba cuántos casos hay en el denominador antes de interpretar una métrica. Para pasar de puntuaciones a clases, elige el **umbral (threshold)** con validación según el coste de cada error. Al reducirlo suele aumentar el recall y pueden crecer las falsas alertas.',
        steps(
          '**Fija una baseline.** Predice la mediana de entrenamiento si comparas MAE, la media si comparas MSE o la clase mayoritaria como referencia sencilla de clasificación. Evalúa cada modelo y su referencia en las mismas filas y con la misma métrica.',
          '**Valida según cómo llegan los datos.** En validación cruzada de k pliegues, cada pliegue se evalúa tras ajustar con los otros. Puedes estratificar cuando convenga preservar la proporción de clases, separar por grupos si una vivienda aparece varias veces o seguir el orden temporal si predices el futuro.',
          '**Evita la fuga de información.** Aprende imputaciones, escalado y PCA dentro de cada pliegue de entrenamiento. Usa validación para elegir el modelo y su umbral. Reserva test para estimar el rendimiento final una vez cerradas esas decisiones.'
        ),
        sources(
          ['Capítulo 04 · errores de regresión y unidades','#/regresion-lineal/metricas'],
          ['Capítulo 04 · R² y baseline','#/regresion-lineal/varianza-r2'],
          ['Capítulo 05 · umbrales y matriz de confusión','#/regresion-logistica/umbral'],
          ['scikit-learn · métricas de evaluación','https://scikit-learn.org/stable/modules/model_evaluation.html'],
          ['scikit-learn · validación cruzada','https://scikit-learn.org/stable/modules/cross_validation.html'])
      ]),
      lesson('referencias-eda','Referencias para el análisis exploratorio',[
        sources(
          ['NIST/SEMATECH · Exploratory Data Analysis','https://www.itl.nist.gov/div898/handbook/eda/eda.htm'],
          ['Capítulo 02 · bibliografía de Estadística y probabilidad','#/estadistica/bibliografia'])
      ])
    ]
  },
  linearChapter,
  logisticChapter,
  extraChapter
]
