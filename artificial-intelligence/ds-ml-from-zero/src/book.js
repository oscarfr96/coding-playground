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
    description: 'De la ingeniería de software a la ciencia de datos y el machine learning. Una guía para aprender el oficio y un manual al que volver cuando lo ejerzas.',
    sections: [
      lesson('por-que', 'Por qué escribo este libro', [
        "Soy Óscar Fraile. Vengo de la ingeniería de software y me he reconvertido hacia la ciencia de datos y la ingeniería de machine learning. Empecé a escribir durante ese cambio de carrera. Al principio necesitaba entender cómo se pasa de una tabla a una conclusión que puedas defender. Luego quise guardar esas explicaciones para el día en que me tocara repetir el trabajo.",
        "El libro está pensado para quien quiere **aprender a trabajar con datos**, también si la curiosidad es lo que le ha traído hasta aquí. Puedes avanzar despacio, volver a un ejemplo y hacerte tus propias preguntas. Cuando ya estés trabajando en ello, puedes abrirlo por el apartado que necesites. Imagina que llega una tabla de viviendas y te piden una estimación para el viernes. Estas son tres preguntas que te ayudarán a empezar.",
        steps(
          "**¿Qué representa una fila?** Una vivienda puede aparecer en varios anuncios. Contar filas y contar viviendas daría respuestas distintas.",
          "**¿Qué resume una cifra?** Una superficie media de 100 m² es compatible con pisos muy parecidos o con una mezcla de estudios y casas enormes.",
          "**¿Qué ocurrirá con datos nuevos?** Un modelo de precios tendrá que funcionar también con viviendas que nunca vio durante el entrenamiento."
        ),
        "En un proyecto real hay trabajo antes y después de elegir un algoritmo. Primero averiguas de dónde vienen los datos y qué decisión tiene que tomar alguien con ellos. Después compruebas el resultado con ejemplos nuevos y, si merece la pena usarlo, piensas cómo integrarlo en una aplicación. Ese recorrido une la ciencia de datos con la ingeniería de software y da forma al libro."
      ]),
      lesson('recorrido', 'Cómo recorrer el cuaderno', [
        "En la tabla de abajo hay cinco viviendas inventadas. Tapa con la mano la última fila e imagina que en ella pone 500 m² en vez de 140. ¿Qué cambiaría en tu idea de una vivienda típica? Esa pregunta vuelve varias veces en el libro. Cada vez tendrás una herramienta más para responderla.",
        steps(
          "**Representa.** En Python, usa una lista para guardar superficies y un diccionario para describir una vivienda. Luego filtra filas de una tabla por superficie.",
          "**Resume.** En estadística, calcula el centro y la dispersión. Predice qué cambiará si una vivienda es mucho mayor que las demás.",
          "**Investiga.** En EDA, busca qué registro explica el cambio y decide qué comprobarías antes de entrenar un modelo."
        ),
        "Antes de pulsar **Ejecutar**, intenta anticipar una parte pequeña de la salida. Lee el resultado, abre su explicación y cambia un solo dato. **Restablecer** recupera el código inicial. Cada celda funciona por sí sola.",
        "Si empiezas desde cero, sigue Python, las primeras tres lecciones de estadística y el análisis exploratorio. Después podrás predecir un precio con la regresión lineal y estimar una probabilidad con la logística. Vuelve a probabilidad, inferencia y álgebra cuando aparezca la pregunta que las hace necesarias."
      ], {table: {
        caption: 'Las cinco viviendas del cuaderno',
        columns: ['Vivienda', 'Superficie (m²)', 'Habitaciones'],
        rows: [['A', '60', '1'], ['B', '80', '2'], ['C', '100', '3'], ['D', '120', '3'], ['E', '140', '4']]
      }}),
      lesson('web-del-libro', 'Qué puedes hacer en la web del libro', [
        'Has llegado a la extensión del libro. Aquí puedes mover un punto en un gráfico, cambiar una línea de Python y ver qué efecto tiene. Cuando quieras practicar, prueba a ^^anticipar un resultado^^, ejecuta la celda y lee su explicación. Después cambia una sola cosa y compara.',
        'Si estás resolviendo algo en el trabajo, abre la **hoja de consulta**. Reúne las operaciones, fórmulas y criterios que suelen hacer falta con prisa. Cada entrada enlaza a su capítulo para que puedas recuperar el ejemplo entero.',
        {kind:'sources', title:'Entra por lo que necesites', links:[
          ['Escribir y ejecutar una primera cuenta con Python', '#/python/primera-celda'],
          ['Mover la recta y ver cómo cambian los residuos', '#/regresion-lineal/recta'],
          ['Consultar comandos, fórmulas y métricas', '#/consulta']
        ]}
      ])
    ]
  },
  pythonChapter,
  {
    id: 'estadistica', number:'02', short:'Estadística y probabilidad', title:'Estadística y probabilidad',
    description:'Si te preguntan si una vivienda de 100 m² es típica, la media solo cuenta parte de la historia. Aquí aprenderás a describir la muestra y a explicar hasta dónde llegan tus conclusiones.',
    sections:[
      lesson('muestra','Población, muestra y variables',[
        "Quieres conocer el tamaño de las viviendas de una ciudad, pero esta mañana solo puedes visitar cinco. Todas las viviendas sobre las que preguntas forman la **población**. Las cinco que visitas son tu **muestra**. Si las cinco están en la misma urbanización, sabrás algo de ella y te faltarán barrios para hablar con confianza de toda la ciudad.",
        "Antes de contar filas, ^^decide qué representa cada una^^. Si guardas un anuncio por fila, una vivienda anunciada dos veces contará dos veces. Esa elección define la **unidad de observación**. En cada fila anotas **variables**. El barrio es una categoría, las habitaciones son un recuento y la superficie es una medida."
      ], example('Contar observaciones y categorías', `barrios = ["Norte", "Sur", "Norte"]
print(len(barrios), len(set(barrios)))`,
      'Hay tres anuncios, así que la primera cuenta da 3. Norte aparece dos veces. Al contar barrios distintos solo quedan Norte y Sur, de ahí el 2.')),
      lesson('centro','Media, mediana, moda y percentiles',[
        "Ordena las cinco superficies de la introducción y coloca el dedo sobre la tercera. Estás señalando la **mediana**, 100 m². Si hubiera dos valores centrales, promediarías ambos. Ahora imagina que repartes los metros a partes iguales entre las cinco casas. A cada una le tocaría la **media**, que en este caso también es 100 m².",
        "¿Y si la última casa mide 500 m²? Al repartir, a todas les toca más. Tu dedo, en cambio, ^^sigue en la tercera casilla^^. Para categorías como el barrio hay otra pregunta más natural. La **moda** te dice cuál se repite más y admite empates.",
        "El **percentil** p marca aproximadamente el valor por debajo del que queda el p % de los datos. El percentil 90 de un tiempo de espera ayuda a describir la cola que la media puede ocultar. Q1, Q2 y Q3 son los percentiles 25, 50 y 75, y Q2 coincide con la mediana. Un percentil puede caer entre dos valores observados. El método de cálculo importa en muestras pequeñas.",
        library("pandas · Series",
          ["s.mean() / s.median()","Calculan la media y la mediana de los valores presentes."],
          ["s.mode()","Devuelve todos los valores empatados en la frecuencia máxima."],
          ["s.quantile([0.25, 0.5, 0.75, 0.9])","Devuelve los cuartiles y el percentil 90. Por defecto usa interpolación lineal."])
      ], example('Comparar dos medidas de centro', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
print(area.mean(), area.median())`, 'Última superficie', [
      ['140', 'Los extremos están a la misma distancia de 100 y se equilibran al promediar. La tercera vivienda también mide 100 m², así que media y mediana coinciden.'],
      ['500', 'La última vivienda gana 360 m². Al repartir ese aumento entre cinco, ^^la media sube 72 y llega a 172 m²^^. ^^La tercera posición sigue ocupada por 100 m²^^.']
    ])),
      lesson('dispersion','Varianza, desviación típica e IQR',[
        "Dos calles pueden tener la misma superficie media. En una todos los pisos miden 100 m². En otra, la mitad mide 60 y la otra mitad, 140. La **varianza** distingue esas calles. Mide cuánto se aleja cada dato de la media, eleva las distancias al cuadrado para que se sumen y divide la suma entre el número de datos. Para estimar la varianza de una población a partir de una muestra aleatoria, el divisor habitual es n − 1.",
        formula('s² = Σ(xᵢ − x̄)² / (n − 1)     ·     s = √s²', 'La desviación típica o estándar s recupera la unidad de los datos. Para una superficie, la varianza se expresa en m⁴ y la desviación en m².'),
        "El **rango intercuartílico** o **IQR = Q3 − Q1** mide la amplitud del 50 % central. Combina media con desviación típica cuando quieras describir datos aproximadamente simétricos. Combina mediana con IQR cuando haya colas largas o valores extremos. La regla de 1,5 × IQR señala posibles atípicos (outliers) para investigar en el capítulo 03.",
        library("pandas",
          ["s.var() / s.std()","Usan n − 1 por defecto y requieren al menos dos datos válidos. Con ddof=0 usan el número de valores válidos como divisor."],
          ["s.quantile(0.75) - s.quantile(0.25)","Calcula el IQR en la unidad original."])
      ], example('Comparar desviación típica e IQR ante un extremo', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
q1, q3 = area.quantile([0.25, 0.75])
print("Desviación muestral:", round(area.std(), 2), "m²")
print("IQR:", q3 - q1, "m²")`, 'Última superficie', [
      ['140', 'Con pasos regulares de 20 m², la desviación muestral es 31,62 m². Los cuartiles caen en 80 y 120, separados por 40 m².'],
      ['500', 'La distancia de 500 a la media pesa mucho al elevarla al cuadrado. La desviación sube a 184,72 m². Los cuartiles siguen en 80 y 120, por eso ^^el IQR conserva sus 40 m²^^.']
    ])),
      lesson('ruta-estadistica','Qué leer a continuación',[
        'Con la media, la mediana y la dispersión ya puedes abrir una tabla, describir un barrio e investigar una vivienda fuera de lo habitual. Si es tu primera vuelta, pasa al análisis exploratorio. Los siguientes apartados de este capítulo se pueden consultar en tres momentos distintos.',
        {kind:'check', question:'Si la casa de 140 m² pasa a 500 m², ¿qué resumen conservarías para hablar de una casa típica?', answer:'La mediana sigue en 100 m², con dos casas a cada lado. Si te preguntan cuántos metros cuadrados tendría cada una al repartir toda la superficie, entonces te interesa la media, que pasa a 172 m².'},
        {kind:'sources', title:'Elige según tu pregunta', links:[
          ['Tengo una tabla y quiero saber por dónde empezar → Análisis exploratorio', '#/eda/inspeccion'],
          ['¿Qué cambia al conocer un dato más? → Probabilidad y condiciones', '#/estadistica/probabilidad'],
          ['¿Cuánto podría variar mi estimación? → Inferencia e intervalos', '#/estadistica/inferencia'],
          ['¿Cómo combina un modelo varias medidas? → Vectores y matrices', '#/estadistica/vectores']
        ]}
      ]),
      lesson('probabilidad','Probabilidad y condiciones',[
        "Saca al azar una de las cinco fichas de vivienda, todas con la misma oportunidad de salir. Tres tienen al menos tres habitaciones. La **probabilidad** de sacar una de esas tres es 3/5. Si antes retiras las casas de menos de 100 m², ^^cambia el grupo del que sacas la ficha^^. Esa es la intuición de la **probabilidad condicionada**.",
        library('Reglas básicas',
          ['P(Aᶜ) = 1 − P(A)', 'Complemento. Sirve, por ejemplo, para calcular la probabilidad de que ocurra al menos un éxito a partir de la probabilidad de cero éxitos.'],
          ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'Unión. Resta los casos comunes para contarlos una sola vez.'],
          ['P(A | B) = P(A ∩ B) / P(B)', 'Probabilidad condicionada. El denominador pasa a ser B y debe tener probabilidad positiva.'],
          ['P(A ∩ B) = P(A) × P(B)', 'Esta igualdad caracteriza la independencia. Si P(B) > 0, equivale a que observar B conserva la probabilidad de A.']),
        library("pandas", ["a[b].mean()","Para dos Series booleanas con el mismo índice, selecciona los casos donde b es verdadera y calcula la proporción que también cumple a. El grupo debe contener observaciones."])
      ], example('Proporción de viviendas con tres habitaciones o más', `import pandas as pd
df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, 4]})
grupo = df.loc[df["m2"] >= «valor»]
print((grupo["hab"] >= 3).mean())`, 'Superficie mínima', [
      ['60', 'Entran las cinco viviendas. Tres tienen al menos tres habitaciones. La media de los cinco valores lógicos es 3/5 = 0,6.'],
      ['100', 'Al exigir 100 m² quedan tres viviendas. Las tres cumplen la condición de habitaciones, así que sale 3/3 = 1.'],
      ['120', 'Quedan dos viviendas, con tres y cuatro habitaciones. Las dos cumplen y la fracción es 2/2 = 1, aunque el grupo sea más pequeño.']
    ])),
      lesson('bayes','Teorema de Bayes y tasa base',[
        "Un detector reconoce nueve de cada diez anuncios duplicados. Te llega una alerta suya. ¿Qué probabilidad hay de que el anuncio esté realmente repetido? Para contestar hace falta saber también cuántos anuncios se repiten en el portal y cuántos originales generan falsas alarmas. El **teorema de Bayes** reúne esas tres piezas.",
        formula('P(A | B) = P(B | A) × P(A) / P(B)', 'Si P(B) > 0, el denominador puede calcularse como P(B | A) × P(A) + P(B | Aᶜ) × P(Aᶜ). Incluye todas las formas de observar B.'),
        'Supón que 100 de 10 000 anuncios son duplicados. Un detector marca el 90 % de los duplicados y el 5 % de los demás. Produce 90 alertas acertadas y 495 falsas. Entre las 585 alertas, unas **15 de cada 100** corresponden a duplicados. ^^La tasa base del 1 %^^ explica por qué las alertas falsas siguen siendo frecuentes.'
      ], example('Recalcular la probabilidad de un duplicado tras una alerta', `previa = «valor»
sensibilidad = 0.90
falsos_positivos = 0.05
alerta = sensibilidad * previa + falsos_positivos * (1 - previa)
print(f"P(duplicado | alerta) = {sensibilidad * previa / alerta:.1%}")`, 'Proporción de duplicados', [
      ['1 %', '0.01', 'De 10 000 anuncios, el detector marcaría 90 duplicados y 495 anuncios originales. Al abrir una alerta, la fracción que interesa es 90/585, aproximadamente el 15,4 %.'],
      ['5 %', '0.05', 'Con 500 duplicados esperarías 450 aciertos y 475 falsas alertas por cada 10 000 anuncios. Entre todas las alertas, 450/925 corresponderían a duplicados.'],
      ['20 %', '0.20', 'Con 2000 duplicados esperarías 1800 aciertos y 400 falsas alertas. Cambió la mezcla de anuncios y ahora 1800/2200 alertas, un 81,8 %, corresponderían a duplicados.']
    ])),
      lesson('distribuciones','Variables aleatorias, esperanza y distribuciones',[
        "Imagina que observas las visitas a un anuncio durante una hora. Puedes contar cuántas recibe o medir cuánto dura la primera. En ambos casos asignas un número a un resultado incierto. Eso es una **variable aleatoria**. El recuento es discreto y la duración, continua. Una **distribución** describe qué resultados son más o menos probables. En una medida continua se calculan probabilidades para intervalos mediante áreas bajo una curva.",
        formula('E[X] = Σ x × P(X = x)', 'La esperanza es el promedio teórico ponderado por la probabilidad. Para una variable continua con densidad, se usa la integral ∫ x f(x) dx. Con un 30 % de probabilidad de recibir 10 visitas y un 70 % de recibir 0, la esperanza es 3.'),
        library('Cuándo usar cada distribución',
          ['Normal(μ, σ²)', 'Modelo continuo y simétrico con media μ y desviación típica σ. Una normal contiene alrededor del 68 %, 95 % y 99,7 % de su probabilidad a una, dos y tres desviaciones de la media.'],
          ['Binomial(n, p)', 'Cuenta éxitos en n ensayos independientes con la misma probabilidad p. Su esperanza es n × p. Ejemplo: cuántos usuarios convierten de entre 100 con una misma tasa de conversión.'],
          ['Poisson(λ)', 'Cuenta sucesos en un intervalo fijo cuando son independientes y la tasa es aproximadamente constante. λ es el recuento esperado por intervalo y también su varianza. Ejemplo: llegadas por hora durante una franja estable.']),
        'Compara el modelo con los datos que lo motivan. Una mezcla de barrios puede dar dos picos y las llegadas en hora punta pueden exigir una tasa distinta de la usada durante la madrugada.'
      ], example('Calcular el área central de una normal', `from statistics import NormalDist
normal = NormalDist(100, 20)
k = «valor»
print(round(100 * (normal.cdf(100 + k*20) - normal.cdf(100 - k*20)), 2), "%")`, 'Distancia en desviaciones', [
      ['1', 'La franja cubre de 80 a 120, una desviación a cada lado de 100. ^^Restar las probabilidades acumuladas en los dos bordes^^ deja el 68,27 % dentro.'],
      ['2', 'Entre 60 y 140 caben dos desviaciones a cada lado de 100. La franja ya incluye el 95,45 % de la probabilidad.'],
      ['3', 'El intervalo de 40 a 160 cubre tres desviaciones a cada lado. Las dos colas que quedan fuera suman apenas un 0,27 %.']
    ])),
      lesson('inferencia','Teorema central del límite e intervalos de confianza',[
        "Si pudieras volver mañana y elegir otras cinco casas, seguramente obtendrías otra media. La **inferencia estadística** pregunta cuánto margen conviene dar a la cifra de hoy para estimar la media de la ciudad. Para practicar el cálculo supondremos que las cinco casas proceden de una muestra aleatoria independiente de una población aproximadamente normal.",
        "Imagina un histograma con un eje horizontal de **medias de muestras**. Cada muestra nueva aporta una media al dibujo. El **teorema central del límite** explica por qué ese dibujo tiende a parecerse a una campana ^^al aumentar el tamaño de cada muestra^^, bajo condiciones como observaciones independientes, con la misma distribución y varianza finita. Si hay mucha asimetría, la aproximación puede tardar en ser buena.",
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
print(f"IC del 95 %: [{limites[0]:.1f}, {limites[1]:.1f}] m²")`,
      'Las cinco superficies suman 500 m², de ahí la media de 100. Con solo cinco observaciones, el margen de Student es amplio, unos 39,3 m² a cada lado. El intervalo estima la media poblacional bajo los supuestos de muestreo.')),
      lesson('contrastes','Contrastes, p-value y errores tipo I y II',[
        "Dos fichas de un portal muestran el mismo piso con fotos distintas. Una recibe más contactos esta semana. ¿Cuánto sorprendería esa diferencia si ambas fotos funcionaran igual? Un **contraste de hipótesis** arranca con esa explicación provisional, la **hipótesis nula** (H₀). La alternativa (H₁) dice que las tasas difieren.",
        'El **p-value** o **valor p** mide, suponiendo H₀ y los supuestos del contraste, la probabilidad de obtener un estadístico tan extremo como el observado o más. Si p ≤ α, la regla rechaza H₀ al nivel α fijado de antemano. Informa también la dirección del efecto, su tamaño y un intervalo adecuado. Una diferencia pequeña puede generar un p-value bajo con muchos datos.',
        {kind:'check', question:'Si obtienes un valor p de 0,03, ¿qué significa ese 3 %?', answer:'Imagina repetir el experimento muchas veces en un mundo donde H₀ es cierta y se cumplen los supuestos. En torno a tres de cada cien repeticiones darían un estadístico al menos tan extremo como el observado. Esa proporción describe los resultados que esperarías bajo H₀. Para asignar una probabilidad a la propia hipótesis haría falta otro planteamiento.'},
        library('Errores de decisión',
          ['Tipo I · α', 'Rechazar H₀ cuando es cierta. El nivel α fija un límite a la probabilidad de este error bajo los supuestos del contraste.'],
          ['Tipo II · β', 'No rechazar H₀ ante un efecto real de un tamaño dado. La potencia, 1 − β, aumenta generalmente con el tamaño muestral para un efecto fijo.'])
      ]),
      lesson('bootstrap-ab','Bootstrap y experimentos A/B',[
        "Escribe en una tarjeta el resultado de cada usuario y mete las tarjetas de un grupo en una bolsa. Saca una, anota el resultado y **devuélvela** antes de sacar la siguiente. Cuando hayas hecho tantas extracciones como usuarios, tendrás una réplica. Es posible que un usuario figure dos veces y otro ninguna. Ese es el remuestreo **con reemplazo** del bootstrap.",
        "Al repetir el proceso obtienes muchas versiones plausibles de tu estadístico a partir de los datos observados. El intervalo percentil del 95 % va del percentil 2,5 al 97,5 de esas réplicas. Si varios datos corresponden a un mismo usuario o a días consecutivos, ^^el remuestreo debe respetar esas dependencias^^.",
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
print(f"p-value de Fisher: {fisher_exact(tabla).pvalue:.3f}")`,
      'B registra 30 contactos por cada 100 usuarios y A registra 20. Son 10 puntos porcentuales de ventaja observada. El intervalo de −2 a 22 puntos incluye el cero y el valor p de 0,141 supera 0,05. Esta muestra deja abierta la posibilidad de que ambas tasas poblacionales sean iguales.')),
      lesson('vectores','Vectores, normas, distancias y similitud coseno',[
        "Dibuja una flecha desde el origen hasta (1, 2). Otra que llega a (2, 4) apunta en el mismo sentido y es el doble de larga. Si preguntas cuánto separa sus puntas obtienes una **distancia**. Si preguntas cuánto se parecen sus direcciones obtienes una **similitud**. Un vector de características funciona igual, con una coordenada por dato y un orden de columnas que debemos conservar.",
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
print("Similitud coseno:", (x @ y) / (np.linalg.norm(x) * np.linalg.norm(y)))`,
      'El producto escalar suma 1 × 2 + 2 × 4 = 10. Las puntas están a √5 unidades, pero una flecha es el doble de la otra y ambas apuntan en el mismo sentido. Su coseno es 1. El diminuto desajuste decimal viene del redondeo del ordenador.')),
      lesson('matrices','Matrices, productos, transpuesta, inversa y rango',[
        "Cada vivienda ocupa una fila y cada característica, una columna. Al poner esos números en un rectángulo tienes una **matriz**. Si anotas superficie y habitaciones para cinco casas, su forma es (5, 2). Multiplicarla por dos pesos permite combinar esas dos características de la misma manera en cada vivienda.",
        library('Operaciones de consulta',
          ['A @ B', 'Producto matricial. Una matriz (m, n) por otra (n, p) da una matriz (m, p). Cada entrada es el producto escalar de una fila de A y una columna de B. En NumPy A * B multiplica elemento a elemento.'],
          ['A.T', 'Transpuesta. Intercambia filas y columnas. Una matriz (m, n) pasa a ser (n, m).'],
          ['A⁻¹', 'Inversa. Existe si A es cuadrada y de rango completo. Satisface A @ A⁻¹ = I. Para resolver Ax = b, usa np.linalg.solve(A, b) con una matriz cuadrada invertible.'],
          ['np.linalg.matrix_rank(A)', 'El rango cuenta dimensiones linealmente independientes. Dos columnas proporcionales aportan una sola dirección y pueden impedir estimar coeficientes únicos.']),
        'Comprueba las formas antes de multiplicar. X de forma (n, p) por w de longitud p produce un valor por observación.'
      ], example('Obtener una estimación por fila', `import numpy as np
viviendas = np.array([[60, 2], [80, 3]])
pesos = np.array([2, 15])
print(viviendas @ pesos + 20, "k€")`,
        'Cada fila repite la misma cuenta con sus propios datos. Para la primera vivienda salen 60 × 2 + 2 × 15 + 20 = 170 k€. Para la segunda, 80 × 2 + 3 × 15 + 20 = 225 k€. El resultado conserva una estimación por vivienda.')),
      lesson('pca-svd','Transformaciones lineales, autovectores, PCA y SVD',[
        "Imagina un dibujo hecho sobre papel cuadriculado. Puedes girar el papel, estirarlo en una dirección o proyectar todos los puntos sobre una línea que pase por el origen. Son **transformaciones lineales**. Respetan las sumas y los cambios de escala, y puedes representarlas con una matriz.",
        formula('Av = λv, con v ≠ 0', 'Un autovector v conserva su dirección bajo la transformación, salvo un posible cambio de sentido o que el resultado sea cero. λ es su autovalor.'),
        "Dibuja superficie en el eje horizontal y habitaciones en el vertical. Si los puntos forman una nube alargada, gira una regla hasta alinearla con el eje largo de la nube. Proyectar cada punto sobre esa regla conserva buena parte de lo que distingue unas casas de otras usando una sola coordenada.",
        "El **análisis de componentes principales (PCA)** centra los datos y busca precisamente esa primera dirección de máxima varianza. Si necesitas otra, elige la que más variación recoge entre las perpendiculares a la primera. En la matriz de covarianza, los autovectores dan esas direcciones y los autovalores miden cuánta varianza recoge cada una.",
        'La **descomposición en valores singulares (SVD)** factoriza una matriz, incluso rectangular, como X = UΣVᵀ. Si X está centrada, las columnas de V dan las direcciones principales del PCA. Para conservar k componentes, proyecta los datos centrados sobre las primeras k direcciones.',
        'Considera estandarizar cuando las unidades o escalas sean distintas. Si el PCA forma parte de un modelo, aprende el centrado, el escalado y las componentes con los datos de entrenamiento de cada partición.'
      ], example('Medir cuánta varianza conserva la primera componente', `import numpy as np

X = np.array([[60, 1], [80, 2], [100, 3], [120, 3], [140, 4]])
X = (X - X.mean(axis=0)) / X.std(axis=0, ddof=1)
_, valores, vt = np.linalg.svd(X, full_matrices=False)
fraccion = valores[0]**2 / np.sum(valores**2)
print(f"Varianza explicada por la primera componente: {fraccion:.1%}")
print("Forma después de proyectar:", (X @ vt[:1].T).shape)`,
      'Superficie y habitaciones suelen crecer juntas en estas cinco filas. Tras igualar las escalas, una sola dirección recoge el 98,5 % de la variación. La forma `(5, 1)` confirma que conservamos las cinco viviendas y damos una coordenada a cada una.')),
      lesson('gradiente','Funciones, derivadas parciales y gradientes',[
        'Una **función** asigna una salida a cada entrada. La pendiente entre dos puntos mide el cambio medio de la salida por unidad de entrada. La **derivada** es el límite de esa pendiente al acercar ambos puntos y describe el cambio local. Para f(x) = x², f′(x) = 2x y en x = 3 la pendiente es 6.',
        "Para una vivienda con dos características puedes hacer dos preguntas por separado. ¿Qué pasa con el precio estimado si añado un metro cuadrado y dejo las habitaciones como estaban? ¿Y si cambio solo las habitaciones? Una **derivada parcial** describe un cambio pequeño en una sola coordenada. El **gradiente** reúne todas las pendientes parciales. En geometría euclídea apunta hacia donde la función diferenciable crece más deprisa, siempre que sea distinto de cero.",
        formula('f(x, y) = x² + 3y²     →     ∇f(x, y) = (2x, 6y)', 'En (2, 1), un cambio pequeño en y tiene más efecto sobre f que el mismo cambio en x. La regla de la cadena permite seguir ese efecto a través de funciones compuestas.')
      ]),
      lesson('optimizacion','Pérdida, descenso del gradiente y regularización',[
        "En la celda de abajo hay un juego con una sola regla. Elegimos un peso y pagamos `(peso − 3)²`. Acertar con 3 cuesta cero y alejarse cuesta cada vez más. Esa cuenta es una **función de pérdida**. En un modelo real solemos promediar la pérdida de muchas predicciones y ajustar los pesos para que ese promedio baje.",
        formula('θ ← θ − η ∇J(θ)', 'El descenso del gradiente actualiza los parámetros θ en sentido opuesto al gradiente del objetivo J. La tasa de aprendizaje η controla el tamaño del paso.'),
        'Un **learning rate** pequeño puede hacer lento el aprendizaje. Uno grande puede cruzar el mínimo repetidamente o hacer crecer la pérdida. Sigue la pérdida de entrenamiento y la métrica de validación mientras ajustas el modelo.',
        'La **regularización** añade una penalización al objetivo. L2 añade λ Σ wⱼ² y favorece pesos pequeños. L1 añade λ Σ |wⱼ| y puede llevar algunos pesos a cero. λ controla la intensidad y se elige con validación.'
      ], example('Ver cómo la tasa de aprendizaje cambia los pasos', `peso = 0.0
tasa = «valor»
for paso in range(1, 7):
    gradiente = 2 * (peso - 3)
    peso -= tasa * gradiente
    print(f"Paso {paso}: peso = {peso:.2f}, pérdida = {(peso - 3)**2:.2f}")`, 'Tasa de aprendizaje', [
      ['0.05', 'El mínimo está en 3. Con esta tasa, cada paso recorre solo el 10 % de la distancia pendiente y el peso llega a 1,41 tras seis pasos.'],
      ['0.25', 'Cada actualización recorre la mitad de la distancia que falta hasta 3. La sexta pérdida se imprime como 0,00 por el redondeo a dos decimales.'],
      ['1.1', 'El primer paso salta de 0 a 6,60 y cruza el mínimo. Cada salto deja un 20 % más de distancia que el anterior, así que el peso oscila y la pérdida crece.']
    ])),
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
    description:'Te llega una tabla con datos que faltan, anuncios repetidos y una vivienda de 1500 m². Aprende qué mirar primero, cómo comprobar tus sospechas y qué dejar anotado antes de entrenar.',
    sections:[
      lesson('inspeccion','Un primer vistazo',[
        "Acabas de recibir una tabla de anuncios. Antes de calcular nada, abre unas filas. ¿Son anuncios o ventas cerradas? ¿La superficie está en m²? ¿De qué barrios y fechas proceden? Este primer contacto forma parte del **análisis exploratorio de datos (EDA)**. Si tu objetivo es entrenar un modelo, ^^reserva primero los casos con los que lo evaluarás^^ y toma las decisiones de exploración y limpieza con los de entrenamiento.",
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
print(«valor»)`, 'Consulta', [
      ['df.head()', 'La fila de índice 1 contiene `NaN`. El registro existe, aunque su superficie quedó sin anotar.'],
      ['df.isna().sum()', '`isna()` marca solo la segunda superficie. Al sumar esas marcas aparece una ausencia en la columna `m2`.'],
      ['df.dtypes', 'pandas ha reunido los números y la ausencia `NaN` en una columna `float64`. Por eso 60 y 80 aparecen con decimal al ver las filas.']
    ])),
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
        caption:'Resumen de las cinco viviendas',
        columns:['Fila','Superficie','Habitaciones','Cómo leer la superficie'],
        rows:[['count','5','5','Hay cinco observaciones válidas.'],['mean','100','2,6','El promedio es de 100 m².'],['std','31,62','1,14','La desviación muestral es de 31,62 m².'],['min','60','1','La casa más pequeña mide 60 m².'],['25%','80','2','El primer cuartil está en 80 m².'],['50%','100','3','El valor central es 100 m².'],['75%','120','3','El tercer cuartil está en 120 m².'],['max','140','4','La casa más grande mide 140 m².']]
      }, ...example('Cambiar una observación y leer el resumen', `import pandas as pd
area = pd.Series([60, 80, 100, 120, «valor»])
print(area.describe().round(2))`, 'Última superficie', [
      ['140', 'Hay cinco datos y el central es 100. Los extremos de 60 y 140 están equilibrados, de modo que la media también vale 100 m².'],
      ['500', 'Al pasar de 140 a 500, la suma aumenta 360. La media gana 360/5 = 72 m² y la desviación crece. El centro por posición sigue en 100 m².'],
      ['1500', 'La vivienda de 1500 arrastra la media hasta 372 m². La mediana se queda en 100 y los cuartiles en 80 y 120. Es una pista para volver al anuncio y comprobar qué se midió.']
    ])}),
      lesson('distribucion-eda','Distribuciones, asimetría, histogramas y boxplots',[
        "Imagina que repartes las fichas de vivienda en bandejas de 30 m². En la primera pones las superficies desde 60 hasta menos de 90 m². Al contar las fichas y dibujar una barra por bandeja obtienes un **histograma**. Cambiar los cortes puede ocultar un pico o hacer que aparezca otro. Para comparar barrios, usa los mismos cortes y, si un barrio tiene muchos más anuncios, compara proporciones.",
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
print("Posibles atípicos:", atipicas.tolist())`, 'Última superficie', [
      ['120', 'El 120 abre el intervalo de 120 a 150 m². Cae dentro del límite superior de la regla de Tukey (136,875 m²), así que la lista de posibles atípicos queda vacía.'],
      ['180', 'Los primeros nueve datos siguen en su sitio. El 180 cambia de barra y supera el límite superior de 136,875 m². Por eso también aparece como punto separado.'],
      ['240', 'El único dato que cambia se desplaza hasta la barra que empieza en 240. Sigue fuera del límite de 136,875 m² y la mediana sigue entre 80 y 85 m².']
    ])),
      lesson('correlacion','Relaciones, covarianza y correlación',[
        "Pon la superficie de cada vivienda en el eje horizontal y sus habitaciones en el vertical. Si los puntos suben hacia la derecha, las dos medidas tienden a crecer juntas. La **covarianza** recoge esa tendencia multiplicando, para cada vivienda, las desviaciones de ambas medidas respecto a sus medias. Dos desviaciones del mismo signo aportan un producto positivo.",
        formula('Cov(X, Y) = Σ(xᵢ − x̄)(yᵢ − ȳ) / (n − 1)     ·     r = Cov(X, Y) / (sₓsᵧ)', 'La fórmula usa n observaciones emparejadas y sus desviaciones muestrales. Pearson normaliza la covarianza y elimina las unidades.'),
        "La **correlación de Pearson** mide asociación lineal. Un coeficiente próximo a +1 indica que las variables crecen juntas sobre una recta. Cerca de −1 la relación es decreciente. Una curva también puede producir un valor próximo a cero.",
        steps(
          "**Lee una casilla cruzada.** Cada casilla resume la asociación entre un par de variables. La matriz es simétrica.",
          "**Comprueba la diagonal.** Cada variable con variación tiene correlación 1 consigo misma. Para una columna constante el coeficiente queda indefinido.",
          "**Mira las observaciones.** Un gráfico de dispersión permite ver si ^^un solo punto domina el resultado^^. **Correlación no implica causalidad.**"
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
from scipy.stats import spearmanr

df = pd.DataFrame({"m2": [60, 80, 100, 120, 140], "hab": [1, 2, 3, 3, «valor»]})
print("Covarianza:", round(df["m2"].cov(df["hab"]), 2))
print("Pearson:", round(df["m2"].corr(df["hab"]), 2))
print("Spearman:", round(spearmanr(df["m2"], df["hab"]).statistic, 2))`, 'Habitaciones de la última vivienda', [
      ['4', 'Las viviendas mayores suelen tener más habitaciones. La nube sigue de cerca una recta creciente y Pearson se acerca a 1. El empate en tres habitaciones explica que el orden tampoco sea perfecto.'],
      ['1', 'Una vivienda de 140 m² con una sola habitación rompe la tendencia del grupo. Ese único punto lleva Pearson de aproximadamente 0,97 a 0,16.'],
      ['6', 'Seis habitaciones mantienen a la última vivienda en el primer puesto por tamaño y por habitaciones. Spearman conserva el orden anterior. Pearson sí cambia porque mide también cuánto se aparta ese punto de una recta.']
    ])),
      lesson('atipicos','Valores atípicos, z-score e IQR',[
        "Encuentras un piso anunciado con 1500 m² en una lista donde casi todos rondan los 100. Eso lo convierte en un **posible valor atípico**. La pregunta práctica es qué harías con la fila. Primero mide cuánto se aparta y después ^^vuelve a la fuente para averiguar si el dato tiene sentido^^.",
        steps(
          "**Calcula la distancia.** `z = (x − media) / std` requiere una desviación positiva. Un umbral de |z| > 2 sirve como señal exploratoria. En muestras pequeñas, distribuciones asimétricas o datos con extremos, tanto la media como la desviación pueden distorsionar el z-score.",
          "**Contrasta con los cuartiles.** Busca valores fuera de [Q1 − 1,5 × IQR, Q3 + 1,5 × IQR]. Este criterio es más resistente a un extremo que desplaza la media. En grupos pequeños o con muchos empates, revisa las observaciones y el contexto con especial atención.",
          "**Investiga la causa.** Una vivienda de 1500 m² puede ser una mansión, un edificio entero o un error de unidades. Comprueba el dato original y si la fila pertenece a la población de interés. Documenta la decisión y, si afecta al resultado, compara las conclusiones con y sin ese registro."
        ),
        {kind:'check', question:'El portal confirma que los 1500 m² corresponden a un edificio entero. ¿Conservarías el registro?', answer:'Si tu análisis describe pisos individuales, ese registro tiene otra unidad de observación. Puedes conservarlo en el historial y excluirlo del resumen de pisos, dejando anotado el motivo. Si estudias edificios enteros, esa misma fila podría ser perfectamente válida.'},
        library("pandas",
          ["ventas.quantile([0.25, 0.75])","Obtiene los cuartiles que delimitan el 50 % central. Su diferencia es el IQR."],
          ["z.abs() > 2","abs() convierte la distancia estandarizada a valor absoluto. La máscara detecta extremos a ambos lados de la media."]
        )
      ], example('Situar una venta respecto a su referencia', `media, desviacion = 100, 20
venta = «valor»
print((venta - media) / desviacion)`, 'Venta observada', [
      ['160', '160 supera la media en 60. Cada desviación vale 20, así que está tres desviaciones por encima.'],
      ['100', 'La venta coincide con la media. Su distancia al centro es cero, también al expresarla en desviaciones.'],
      ['40', '40 queda 60 unidades por debajo de la media. Dividir −60 entre 20 da −3. El signo conserva el lado del centro.']
    ])),
      lesson('decision-eda', 'Del hallazgo a una decisión de limpieza', [
        'Dos anuncios tienen el mismo identificador y alguien propone borrar uno. Antes de hacerlo, mira cómo se recogieron. Supón que el portal guarda una fotografía de cada anuncio cada lunes. Dos filas para A podrían ser dos visitas en fechas distintas. La unidad que quieras estudiar decide cómo tratarlas.',
        'Aquí queremos describir la **oferta actual**. Elegimos ^^el registro más reciente de cada anuncio^^, incluso si su superficie falta. Si quisiéramos estudiar la evolución de los anuncios, conservaríamos las fechas. Mira cómo cambia el promedio al responder cada pregunta.'
      ], example('Contar anuncios y superficies disponibles', `import pandas as pd

historial = pd.DataFrame({
    "anuncio": ["A", "B", "A", "C"],
    "dia": [1, 1, 8, 8],
    "m2": [60, 120, 60, None]
})
datos = «valor»
print("Filas:", len(datos))
print("Superficies conocidas:", datos["m2"].count())
print("Media observada:", datos["m2"].mean(), "m²")`, 'Qué quieres describir', [
        ['Oferta actual', 'historial.sort_values("dia").drop_duplicates("anuncio", keep="last")', 'Queda una ficha por anuncio. Hay tres anuncios activos en el ejemplo, pero solo A y B tienen superficie. La media observada es (60 + 120)/2 = 90 m². Para extenderla al tercero habría que saber por qué falta su dato.'],
        ['Historial de capturas', 'historial', 'Se cuentan cuatro capturas. Las dos de A aportan 60 m² cada una y la de B aporta 120. Entre las tres medidas conocidas salen 80 m² de media. ^^A pesa el doble porque aparece en dos fechas^^.']
      ])),
      lesson('evaluacion','Evaluación de modelos: métricas, umbrales y validación',[
        "Has visto un piso enorme. Si mañana tuvieras que estimar precios, ¿te importaría más el error típico o que una sola tasación se desvíe muchísimo? Esa decisión orienta la **métrica** con la que compararás modelos. Si buscas anuncios duplicados, la pregunta cambia. Ahora importan las falsas alertas y los duplicados que se escapan. Las siguientes fórmulas quedan aquí como consulta para los dos capítulos de modelos.",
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
          '**Evita la fuga de información.** Aprende imputaciones, escalado y PCA dentro de cada pliegue de entrenamiento. Usa validación para elegir el modelo y su umbral. ^^Reserva test para estimar el rendimiento final^^ una vez cerradas esas decisiones.'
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
