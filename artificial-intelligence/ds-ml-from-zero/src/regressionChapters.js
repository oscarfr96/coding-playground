import {example} from './example.js'

const section=(id,title,theory,details={})=>({id,title,theory,...details})
const notes=(name,...entries)=>({kind:'library',name,entries})
const steps=(...items)=>({kind:'steps',items})
const formula=(expression,description)=>({kind:'formula',expression,description})
const visual=(type,title,search)=>({kind:'visual',family:'models',type,title,search})
const sources=(...links)=>({kind:'sources',links})

const evaluation = [
  'La **generalización** es la capacidad de producir resultados útiles en observaciones nuevas de la población de interés. El error medido en los datos que sirvieron para ajustar el modelo suele dar una visión optimista de su comportamiento futuro.',
  'Una división **80/20** reserva aproximadamente el 80 % para entrenamiento y el 20 % para prueba o test. El modelo aprende con train. El test permite estimar cómo se comporta ante datos que quedaron fuera del ajuste. El porcentaje adecuado depende del tamaño y del problema.',
  'Para elegir variables, hiperparámetros o umbrales, utiliza una partición de **validación** o validación cruzada dentro del entrenamiento. Conserva el test para la evaluación final. Revisarlo repetidamente para tomar decisiones acaba incorporando información de ese conjunto al diseño.',
  'Hay **fuga de información** cuando el entrenamiento accede a información que faltaría al predecir un caso nuevo. Ajusta imputadores, escaladores y selección de variables usando solo entrenamiento. Un Pipeline ayuda a aplicar el mismo proceso a los demás datos.'
]

export const linearChapter={
  id:'regresion-lineal',number:'04',short:'Regresión lineal',title:'Regresión lineal simple y múltiple',
  description:'Predecir una cantidad, interpretar una recta y medir el error. De una característica a dos o más variables.',
  sections:[
    section('que-predice','Qué predice y qué tipos de datos utiliza',[
      'La **regresión lineal** es un modelo de **aprendizaje supervisado**. Aprende a relacionar características de entrada, X, con una cantidad objetivo conocida, y. Se utiliza para estimar magnitudes como precio, consumo o duración a partir de ejemplos observados.',
      'Un dato **continuo** representa una medida que conceptualmente admite valores intermedios, como superficie o temperatura. Un dato **discreto** toma valores separados, como el número de habitaciones. La precisión con la que se guarda una medida continua depende del instrumento y del formato.',
      'Una variable **categórica** identifica un grupo, como el barrio. Sus códigos numéricos requieren una interpretación adecuada. El barrio 3 no implica una distancia triple respecto al barrio 1. Para incorporarlo se suelen crear indicadores, por ejemplo con OneHotEncoder.',
      'En una regresión puedes utilizar entradas continuas, recuentos e indicadores. La predicción es una cantidad numérica. Un modelo lineal puede devolver 2.7 aunque el objetivo observado sea un recuento. Conviene comprobar si ese tipo de salida es apropiado para el problema.',
      notes('Familia y usos',
        ['Regresión simple','Utiliza una característica para estimar un objetivo numérico. Permite visualizar la relación mediante una recta.'],
        ['Regresión múltiple','Combina dos o más características para estimar un mismo objetivo.'],
        ['Modelo paramétrico y lineal','Resume la relación mediante un número fijo de coeficientes. La predicción es lineal respecto a esos coeficientes.']),
      'En este capítulo, los precios didácticos se expresan en **miles de euros (k€)**. Una predicción de 180 significa 180000 €. Las unidades acompañarán a los coeficientes y a las métricas.'
    ]),
    section('recta','La recta, la pendiente y el término independiente',[
      'Una recta combina un cambio proporcional a la entrada y una parte fija. Usaremos **X** para la entrada, **Y** para la predicción, **m** para la pendiente y **b** para el término independiente.',
      formula('Y = mX + b','Multiplica la entrada X por la pendiente m y suma el término independiente b para obtener la predicción Y.'),
      'La **pendiente m** indica cuánto cambia Y cuando X aumenta una unidad. Si el precio se mide en k€ y la superficie en m², m = 2 significa que añadir un m² incrementa la predicción en 2 k€, equivalentes a 2000 €.',
      'El **término independiente b**, también llamado intercepto, es la predicción para X = 0. Con b = 30, la recta cruza el eje vertical en 30 k€. Una vivienda de cero m² puede quedar fuera del dominio útil del problema. El intercepto sigue siendo necesario para colocar la recta.',
      'En coordenadas cartesianas, la pendiente puede escribirse como **m = tan(θ) = ΔY / ΔX**. El ángulo visible depende de las unidades y de cómo se escalen los ejes del gráfico. Interpretar m como cambio por unidad permite conservar el significado cuando cambias de euros a miles de euros.',
      'Con la fórmula Y = 2X + 30, una superficie X = 80 m² produce Y = 2 × 80 + 30 = 190 k€. Una pendiente positiva hace crecer la predicción, una negativa la reduce y una pendiente cero deja la predicción constante.',
      'En las fórmulas de error utilizaremos **y** para el valor real y **ŷ**, que se lee «y estimada», para la predicción obtenida mediante mX + b. Esto permite distinguir las dos cantidades al compararlas.',
      visual('line','Mover la recta y ver sus residuos','pendiente intercepto término independiente tangente residuo mínimos cuadrados coeficientes'),
      'El botón de ajuste calcula la solución de **mínimos cuadrados ordinarios** para los puntos de la figura. Mover la recta manualmente permite observar cómo varían las distancias verticales a los datos.'
    ]),
    section('residuos','Residuos y error cuadrático',[
      'Un **residuo** es la diferencia entre el valor observado y el valor predicho para una observación. Su signo conserva la dirección del error. Si y = 100 y ŷ = 90, el residuo es 10. Si ŷ = 120, el residuo es −20.',
      formula('eᵢ = yᵢ − ŷᵢ       Error cuadrático = eᵢ²','La distancia vertical entre el punto y la recta se eleva al cuadrado.'),
      'Elevar al cuadrado hace que cada contribución al error sea positiva o cero. Así, un residuo positivo y otro negativo no se compensan al agregarlos. Además, **duplicar un error multiplica su cuadrado por cuatro**. Esto da más peso a las discrepancias grandes.',
      'Mínimos cuadrados elige los coeficientes que minimizan la suma de los errores cuadrados de entrenamiento. Para un conjunto fijo de n observaciones, minimizar esa suma o su media conduce a los mismos coeficientes.',
      visual('squared','Cómo un error grande domina la suma','error cuadrático residuos ventas predicción suma cuadrados MSE 3250'),
      'En el ejemplo inicial, los residuos son 10, −20, 50 y −100. Sus cuadrados suman 13000. Dividir entre cuatro da un MSE de 3250. La última observación aporta 10000 a esa suma.'
    ]),
    section('metricas','MSE, RMSE, MAE y la escala del objetivo',[
      'El **error cuadrático medio**, o MSE, es la media de los errores cuadrados. Resume la discrepancia de las predicciones con los valores reales. En igualdad de datos y unidades, un MSE mayor implica una discrepancia cuadrática media mayor.',
      formula('MSE = (1/n) Σᵢ₌₁ⁿ (yᵢ − ŷᵢ)²','Se calcula sobre un conjunto de predicciones y sus objetivos observados.'),
      'La magnitud del número exige contexto. Un MSE de 10000 equivale a un RMSE de 100. Ese RMSE puede ser pequeño para viviendas de 300000 € y enorme para productos de 15 €. Cambiar el objetivo de euros a k€ divide el MSE por un millón.',
      notes('Métricas y unidades',
        ['MAE = media(|y − ŷ|)','Error absoluto medio. Se expresa en la misma unidad del objetivo y es menos sensible a errores extremos que el error cuadrático.'],
        ['MSE = media((y − ŷ)²)','Se expresa en unidades al cuadrado. Para precios en euros, su unidad es €².'],
        ['RMSE = √MSE','Recupera la unidad original. Conserva la penalización cuadrática de los errores grandes.']),
      'Para juzgar un modelo, calcula métricas en test y compáralas con una **baseline**, como predecir siempre la media de entrenamiento. Define también qué error resulta tolerable para el uso previsto.',
      'Un MSE elevado respecto a esa escala o a una referencia útil puede deberse a variables insuficientes, relaciones que la recta representa mal, valores atípicos, ruido o pérdida de generalización. La métrica señala el problema y el análisis de residuos ayuda a investigarlo.'
    ]),
    section('varianza-r2','Varianza, baseline y R²',[
      'La **varianza** mide cuánto se dispersan los valores respecto a su media. Calcula distancias al centro, las eleva al cuadrado y las promedia. Su unidad también está al cuadrado. La desviación estándar es su raíz y recupera la unidad original.',
      formula('Var(y) = (1/n) Σ(yᵢ − ȳ)²','Aquí tratamos los valores observados como el conjunto completo y usamos divisor n. Para estimar varianza muestral suele usarse n − 1.'),
      'Si predices exactamente la media de los mismos datos que estás evaluando, el MSE coincide con su varianza con divisor n. En test, una baseline debe utilizar la **media aprendida en train**, que puede diferir de la media de test.',
      visual('variance','Varianza y error de una predicción constante','varianza media baseline MSE sesgo dispersión divisor n'),
      'El **coeficiente de determinación R²** compara la suma de errores cuadrados con la dispersión de y alrededor de su media en el conjunto evaluado.',
      formula('R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²','La fórmula supone que el objetivo evaluado tiene variación.'),
      'Un R² de 1 indica predicciones perfectas en esos datos. Cero corresponde al error de predecir su media. Puede ser negativo cuando el modelo produce un error mayor que esa referencia. Un R² de 0.72 expresa una reducción del 72 % en la suma cuadrática frente a esa referencia, dentro del conjunto evaluado.',
      'R² necesita al menos dos observaciones y su fórmula tiene denominador cero cuando y es constante. scikit-learn aplica convenciones para algunos de esos casos. Comprueba el tamaño y la variación de la muestra antes de interpretar el resultado.',
      'La varianza de los datos, la variabilidad de los coeficientes entre muestras y el R² describen aspectos distintos. Un coeficiente inestable puede variar mucho al cambiar las observaciones de entrenamiento, incluso si el ajuste de una muestra parece bueno.'
    ]),
    section('multiple','Dos o más variables y coeficientes parciales',[
      'La **regresión lineal múltiple** combina varias características para predecir un objetivo. Con dos entradas, la predicción forma un plano. Con más entradas, se habla de un hiperplano. La fórmula suma las contribuciones de cada variable.',
      formula('Y = m₁X₁ + m₂X₂ + … + mₚXₚ + b','b es el término independiente. Cada coeficiente mⱼ representa el cambio por unidad de su variable manteniendo las demás constantes.'),
      'Para Y = 2·superficie + 15·habitaciones + 20, el término b es 20 k€, el coeficiente m₁ de superficie es 2 k€/m² y el coeficiente m₂ de habitaciones es 15 k€/habitación. Una vivienda de 80 m² con tres habitaciones tiene una predicción de 225 k€.',
      'El coeficiente de habitaciones compara viviendas con la **misma superficie** y una habitación adicional según la relación del modelo. Ese cambio puede ser poco realista en parte de los datos. Comprueba qué combinaciones aparecen en la muestra.',
      visual('multiple','Sumar las contribuciones de dos variables','regresión múltiple plano coeficientes parciales mantener constantes habitaciones superficie'),
      'Una asociación predictiva requiere cuidado al interpretarla como causa. La **multicolinealidad**, o relación fuerte entre características, puede hacer que distintas combinaciones de coeficientes produzcan predicciones similares. Esto dificulta interpretar cada coeficiente por separado.',
      'El tamaño de dos coeficientes depende de sus unidades. Comparar directamente un coeficiente por m² con otro por habitación puede inducir a error. Al estandarizar las entradas, el coeficiente se expresa por una desviación estándar de la característica.',
      'Aquí usamos un solo objetivo y varias entradas. Un problema con varios objetivos simultáneos también necesita especificar qué representa cada salida.'
    ],example('Ajustar dos características con scikit-learn',`import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[40, 1], [55, 3], [70, 2],
              [90, 3], [110, 4], [125, 2]])
y = 20 + 2*X[:, 0] + 15*X[:, 1]
modelo = LinearRegression().fit(X, y)
print("Coeficientes:", modelo.coef_.round(2))
print("Intercepto:", round(modelo.intercept_, 2))
print("Predicción:", modelo.predict([[80, 3]]))`)),
    section('particion','Generalización y división 80/20',[
      ...evaluation,
      visual('split','Reservar observaciones antes de ajustar','generalización train test validación 80 20 dataset fuga de información'),
      'Una partición aleatoria funciona cuando los ejemplos se pueden repartir de esa forma sin introducir dependencias indebidas. Para series temporales, respeta el orden cronológico. Si varias filas pertenecen a una misma persona, vivienda o empresa, considera una división por grupos.',
      'El **sobreajuste** aparece cuando el modelo aprovecha detalles del entrenamiento que perjudican su comportamiento con datos nuevos. Un error bajo en train y mucho mayor en test puede ser una señal. Un modelo demasiado rígido también puede fallar en ambos conjuntos.',
      'Reservar el 20 % sirve para evaluar la generalización. La calidad de esa evaluación depende de que los datos representen el uso futuro. Cambios de población, de medición o de contexto pueden alterar el rendimiento.'
    ]),
    section('sklearn','fit, predict, score y evaluación completa',[
      'scikit-learn utiliza una interfaz común para los estimadores. Primero prepara los datos, reserva el test, ajusta el modelo con train y calcula predicciones sobre test.',
      notes('LinearRegression',
        ['X','Matriz de forma (n_filas, n_características). Para una sola columna también se conserva la segunda dimensión, por ejemplo [[40], [60]].'],
        ['y','Vector con el objetivo de cada fila, alineado con X.'],
        ['fit(X_train, y_train)','Aprende coeficientes e intercepto a partir de las observaciones de entrenamiento.'],
        ['coef_ / intercept_','Atributos aprendidos. coef_ contiene m en la regresión simple o los coeficientes m₁, m₂… en la múltiple, en el orden de las columnas de X. intercept_ contiene b.'],
        ['predict(X_test)','Devuelve las cantidades estimadas para nuevas filas con el mismo esquema de características.'],
        ['score(X_test, y_test)','En LinearRegression devuelve R². Para calcular MSE, llama a mean_squared_error con los objetivos y las predicciones.']),
      'La siguiente muestra es sintética y tiene ruido. **random_state** fija la partición pseudoaleatoria para repetir la comparación. La baseline aprende su media a partir de train.'
    ],example('Entrenar con el 80 % y evaluar con el 20 %',`import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error

rng = np.random.default_rng(42)
X = rng.uniform(30, 150, size=(100, 1))
y = 30 + 2*X[:, 0] + rng.normal(0, 12, size=100)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)

modelo = LinearRegression().fit(X_train, y_train)
pred = modelo.predict(X_test)
base = DummyRegressor(strategy="mean").fit(X_train, y_train)
mse = mean_squared_error(y_test, pred)

print("Filas train/test:", len(X_train), len(X_test))
print("Pendiente m y término b:", modelo.coef_, modelo.intercept_)
print("MSE (k€²):", round(mse, 2))
print("RMSE (k€):", round(np.sqrt(mse), 2))
print("MAE (k€):", round(mean_absolute_error(y_test, pred), 2))
print("R²:", round(modelo.score(X_test, y_test), 3))
print("MSE baseline:", round(mean_squared_error(
    y_test, base.predict(X_test)), 2))
print("80 m²:", modelo.predict([[80]]).round(2), "k€")`)),
    section('revision','Qué revisar antes de utilizar una regresión',[
      steps(
        '**Representación.** Revisa unidades, ausencias, duplicados y la codificación de categorías. Guarda las transformaciones en un Pipeline cuando proceda.',
        '**Residuos.** Inspecciona si aparecen curvas, grupos o dispersión creciente. Pueden revelar estructura que el modelo deja sin representar.',
        '**Dominio de uso.** Predicciones fuera del rango de entrenamiento son extrapolaciones. Una recta puede producir precios negativos o magnitudes poco plausibles.',
        '**Comparación.** Evalúa contra una baseline con las mismas filas de test y las mismas unidades. Analiza también el error por subgrupos relevantes.',
        '**Complejidad.** Si los coeficientes son inestables, revisa variables redundantes. Ridge o Lasso introducen regularización y se ajustan mediante validación.',
        '**Interpretación.** Para intervalos, pruebas sobre coeficientes o inferencias causales, estudia los supuestos y el diseño del análisis que los justifican.'
      ),
      'La normalidad de las características no es un requisito general para ejecutar mínimos cuadrados. Los supuestos sobre los errores y la independencia son importantes al justificar ciertas inferencias estadísticas. La evaluación predictiva exige comprobar el comportamiento en datos reservados.',
      sources(
        ['scikit-learn · regresión lineal y mínimos cuadrados','https://scikit-learn.org/stable/modules/linear_model.html#ordinary-least-squares'],
        ['scikit-learn · LinearRegression','https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html'],
        ['scikit-learn · métricas de regresión','https://scikit-learn.org/stable/modules/model_evaluation.html#regression-metrics'],
        ['scikit-learn · train_test_split','https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html'],
        ['scikit-learn · fuga de información','https://scikit-learn.org/stable/common_pitfalls.html']
      )
    ])
  ]
}

export const logisticChapter={
  id:'regresion-logistica',number:'05',short:'Regresión logística',title:'Regresión logística',
  description:'Estimar una probabilidad y decidir una clase. Coeficientes, sigmoide, umbrales y evaluación de un clasificador.',
  sections:[
    section('que-clasifica','Qué clasifica y a qué familia pertenece',[
      'La **regresión logística** es un modelo de **aprendizaje supervisado para clasificación**. Aprende a estimar la probabilidad de una clase a partir de características. En el caso binario, el objetivo tiene dos categorías, que podemos codificar como 0 y 1.',
      'Un dato **continuo** representa una medida con valores intermedios, como horas de estudio. Un dato **discreto** toma valores separados, como ejercicios terminados. Las características de un clasificador pueden ser de ambos tipos. El objetivo de clasificación identifica categorías, como aprueba o suspende.',
      'Codificar una clase como 1 permite trabajar con ella numéricamente, conservando su significado de categoría. La **probabilidad p** estimada es un número continuo entre 0 y 1. La **etiqueta predicha** se obtiene al aplicar una regla de decisión a esa probabilidad.',
      'La logística pertenece a los **modelos lineales generalizados**. Combina las características de forma lineal en una escala llamada log-odds y convierte ese resultado en probabilidad mediante una función sigmoide. Se utiliza para decisiones binarias como compra, cancelación o respuesta a una campaña.',
      'Aquí utilizaremos datos didácticos sobre aprobar un examen a partir de horas y ejercicios. Los ejemplos sintéticos permiten estudiar el mecanismo. Para un uso real, el diseño de la muestra, la calidad de las etiquetas y las consecuencias de la decisión forman parte de la evaluación.'
    ]),
    section('sigmoide','De la combinación lineal a la probabilidad',[
      'El modelo calcula primero una puntuación lineal, **z**, con la misma estructura mX + b que hemos utilizado para la recta. Después aplica la **sigmoide**, que transforma esa puntuación en una probabilidad entre cero y uno.',
      formula('z = mX + b','Con una característica, m indica cuánto cambia la puntuación z por unidad de X y b es el término independiente.'),
      formula('z = m₁X₁ + m₂X₂ + … + mₚXₚ + b','Con varias características se suman sus contribuciones, manteniendo un coeficiente para cada entrada.'),
      formula('p = 1 / (1 + e⁻ᶻ)','p representa P(y = 1 | X). Una puntuación z = 0 produce p = 0.5.'),
      'El coeficiente **m** es la pendiente de la puntuación z respecto a X. La probabilidad sigue una curva cuya pendiente local depende también de p. Calculamos primero z y después p.',
      'Con z muy negativa, p se acerca a cero. Con z muy positiva, p se acerca a uno. El símbolo e representa la base de los logaritmos naturales, aproximadamente 2.718.',
      'Con m = 0.8 y b = −4, la fórmula es z = 0.8·horas − 4. Estudiar cinco horas produce z = 0 y una probabilidad de 0.5. Con siete horas, z = 1.6 y p es aproximadamente 0.832. Es una relación ilustrativa fijada para entender la fórmula.',
      visual('sigmoid','Mover la sigmoide e interpretar una probabilidad','regresión logística sigmoide probabilidad intercepto coeficiente odds derivada tangente'),
      'Una probabilidad de 0.8 expresa la estimación del modelo para esa clase dadas las características. La calidad de esas probabilidades se estudia comparándolas con resultados observados, por ejemplo mediante métricas probabilísticas y calibración.'
    ]),
    section('coeficientes','Coeficientes, intercepto, odds y pendiente local',[
      'El **término independiente b** es la puntuación z cuando todas las características valen cero. La probabilidad de ese punto es sigmoid(b). Con b = −4 vale aproximadamente 0.018. Ese origen puede quedar lejos de las observaciones útiles.',
      'Un **coeficiente mⱼ** cambia z en mⱼ unidades al aumentar Xⱼ una unidad y mantener las demás características constantes. Su signo indica la dirección del cambio de la probabilidad de la clase 1.',
      formula('odds = p / (1 − p)       log(odds) = z       factor por unidad = e^mⱼ','Las odds comparan la probabilidad de la clase 1 con la de la clase 0.'),
      'Con p = 0.8, las odds son 4. Con m = 0.8, una unidad adicional de X multiplica las odds por e^0.8 ≈ 2.23. Eso describe una multiplicación de odds. El incremento en puntos de probabilidad depende del punto de partida.',
      'La **pendiente de la tangente a la sigmoide** respecto a Xⱼ es mⱼ·p·(1−p). Cerca de p = 0.5 el efecto local es mayor. Cerca de los extremos se reduce. Para m = 0.8 y p = 0.5, la pendiente local es 0.2 por unidad. Es una aproximación para cambios pequeños.',
      'En un problema binario de scikit-learn, revisa **classes_** para identificar qué etiqueta representa cada columna de probabilidades. Con clases [0, 1], los coeficientes describen el log-odds de la clase 1.',
      'Si usas StandardScaler, los coeficientes del estimador corresponden a las entradas estandarizadas. Una unidad equivale a una desviación estándar de esa característica de entrenamiento. Conserva la escala al interpretarlos. La correlación entre características también puede volver inestables los coeficientes.',
      'Una asociación predictiva entre horas de estudio y aprobar no identifica por sí sola un efecto causal. Otros factores y el modo de recoger los datos pueden influir en la relación observada.'
    ]),
    section('umbral','Umbral y matriz de confusión',[
      'El **umbral** convierte una probabilidad en una etiqueta. Podemos decidir clase 1 cuando p ≥ 0.5, o usar otro valor acorde con el coste de los errores. El umbral se elige con validación y se evalúa después en test.',
      'Un **verdadero positivo (TP)** es un caso de clase 1 clasificado como 1. Un **falso positivo (FP)** es un caso de clase 0 clasificado como 1. Un **falso negativo (FN)** es un caso de clase 1 clasificado como 0. Un **verdadero negativo (TN)** es un caso de clase 0 clasificado como 0.',
      notes('Métricas sobre etiquetas',
        ['Accuracy = (TP + TN) / n','Proporción de etiquetas acertadas. Puede ocultar un mal resultado en la clase minoritaria.'],
        ['Precision = TP / (TP + FP)','Entre los casos clasificados como positivos, qué proporción era realmente positiva.'],
        ['Recall = TP / (TP + FN)','Entre los positivos reales, qué proporción consigue detectar el modelo.'],
        ['F1 = 2·precision·recall / (precision + recall)','Media armónica de precision y recall. Conviene estudiar también la matriz y el contexto de los errores.']),
      visual('threshold','Cambiar el umbral y observar los errores','umbral matriz de confusión falsos positivos negativos accuracy precision recall F1'),
      'Al bajar el umbral, aumenta o se mantiene el número de casos clasificados como 1. Esto puede recuperar positivos y generar más falsos positivos. Si una métrica tiene denominador cero, necesitas una política explícita para comunicarla. En las celdas usamos zero_division=0.',
      'En clasificación binaria con clases [0, 1], predict() elige la clase a partir de la decisión del estimador. Para fijar un umbral personalizado utiliza predict_proba() y aplica explícitamente la comparación. La igualdad exacta en el punto de corte puede depender de la convención de desempate.'
    ]),
    section('perdida','Cómo aprende y cómo medir probabilidades',[
      'Durante el entrenamiento, la logística busca coeficientes que asignen probabilidades adecuadas a las etiquetas observadas. Su pérdida habitual es la **pérdida logarítmica**, o log loss, que penaliza asignar una probabilidad pequeña a la clase que finalmente ocurrió.',
      formula('Log loss = −(1/n) Σ[yᵢ log(pᵢ) + (1−yᵢ) log(1−pᵢ)]','Una probabilidad muy segura y equivocada recibe una penalización grande. Menor pérdida es mejor en los mismos datos.'),
      'Si el resultado es y = 1, predecir p = 0.9 aporta aproximadamente 0.105 a la pérdida. Predecir p = 0.1 aporta aproximadamente 2.303. Un clasificador que predice 0.5 para todos los casos binarios tiene log loss de aproximadamente 0.693 con logaritmos naturales.',
      'También puedes calcular el error cuadrático entre la etiqueta binaria y la probabilidad. En este contexto se denomina **Brier score**. Su versión binaria habitual promedia (y−p)² y va de 0 a 1. Se interpreta como una métrica de calidad probabilística.',
      formula('Brier = media((y − p)²)','Para y ∈ {0,1} y p entre 0 y 1. La normalización puede variar en extensiones multiclase.'),
      'Al hablar de MSE en logística, especifica si comparas etiquetas con probabilidades o con etiquetas predichas. Con etiquetas 0/1, el error cuadrático medio de las etiquetas predichas coincide con la proporción de errores. Esto pierde la información sobre la confianza de cada predicción.',
      'Un Brier o log loss alto indica probabilidades peores respecto a una comparación útil en los mismos datos. Compara con una baseline que aprenda la frecuencia de clases en train. Accuracy y log loss describen propiedades distintas del clasificador.',
      'LogisticRegression incorpora regularización por defecto. El hiperparámetro **C** controla su intensidad de forma inversa. Valores menores implican una regularización más fuerte en las configuraciones habituales. Selecciónalo mediante validación, teniendo en cuenta el escalado.'
    ],example('Comparar probabilidades acertadas y equivocadas',`from sklearn.metrics import log_loss, brier_score_loss

y = [1, 0]
p = «valor»
print("Log loss:", round(log_loss(y, p), 3))
print("Brier:", round(brier_score_loss(y, p), 3))`,'Probabilidades para la clase 1',[
      ['Acertadas con confianza','[0.9, 0.1]'],
      ['Cerca de 0.5','[0.5, 0.5]'],
      ['Equivocadas con confianza','[0.1, 0.9]']
    ])),
    section('varianza','Qué significa la varianza en clasificación',[
      'La **varianza** mide la dispersión alrededor de una media mediante distancias cuadradas. Para una variable binaria que vale 1 con probabilidad p y 0 con probabilidad 1−p, la media es p y su varianza es p(1−p).',
      formula('Y ~ Bernoulli(p)       E[Y] = p       Var(Y) = p(1−p)','La dispersión del resultado binario es máxima en p = 0.5, donde vale 0.25.'),
      'Con p = 0.9, la varianza del resultado binario es 0.09. Con p = 0.5 vale 0.25. Estas cifras describen la variabilidad de Y bajo esa distribución. Una predicción muy confiada y equivocada puede seguir siendo mala aunque p(1−p) sea pequeña.',
      'La **varianza de una característica** es otra cantidad. StandardScaler utiliza la media y dispersión de cada columna de entrenamiento para escalarla. La **variabilidad del modelo entre muestras** describe cuánto cambian sus coeficientes o predicciones si se repite el aprendizaje con otros datos.',
      'El sobreajuste y la regularización se relacionan con esta última variabilidad. La pérdida logarítmica y el Brier evalúan las probabilidades producidas. Explicitar de qué objeto hablas evita confundir varianza con error de predicción.'
    ]),
    section('particion','Generalización, estratificación y buenas prácticas',[
      ...evaluation,
      'Para una partición aleatoria de clasificación, **stratify=y** ayuda a conservar aproximadamente la proporción de clases en train y test. Necesita suficientes observaciones de cada clase para realizar la división. Revisa también el número absoluto de positivos de test.',
      steps(
        '**Esquema.** Codifica el objetivo y confirma el significado de cada clase. Las características deben estar disponibles en el momento de predecir.',
        '**Transformaciones.** Divide antes de ajustar el escalador. Usa Pipeline para que entrenamiento y predicción compartan el preprocesamiento.',
        '**Decisión.** Ajusta C y el umbral mediante validación. Conserva el test para medir el resultado final.',
        '**Desbalance.** Compara con una baseline y estudia precision, recall, matriz de confusión y métricas probabilísticas. Una accuracy alta puede proceder de predecir siempre la clase frecuente.',
        '**Diagnóstico.** Atiende advertencias de convergencia, revisa escala y max_iter, y comprueba subgrupos, calibración y cambios en los datos.'
      ),
      'Una frontera de decisión de la logística es lineal en las características utilizadas. Transformaciones justificadas, como interacciones, pueden ampliar qué relaciones representa. La validación permite comprobar si la mejora se sostiene.'
    ]),
    section('sklearn','fit, predict_proba, predict y score en la práctica',[
      notes('LogisticRegression y Pipeline',
        ['fit(X_train, y_train)','Aprende transformaciones y coeficientes con los datos de entrenamiento.'],
        ['predict_proba(X_test)','Devuelve una probabilidad por clase. El orden de las columnas coincide con classes_.'],
        ['predict(X_test)','Devuelve la etiqueta elegida por el estimador.'],
        ['score(X_test, y_test)','Para este clasificador devuelve accuracy. Para log loss, Brier o recall utiliza sus funciones de métricas.'],
        ['named_steps["logisticregression"].coef_','Accede a los coeficientes m₁, m₂… del estimador dentro del Pipeline. intercept_ contiene b. Sus unidades corresponden a la representación recibida del escalador.']),
      'El ejemplo siguiente genera 240 casos sintéticos a partir de horas de estudio y ejercicios. Reserva el 20 % con estratificación. La semilla permite repetir el ejercicio. La muestra mantiene variabilidad aleatoria incluso para personas con características similares.',
      'La impresión de coeficientes en unidades originales deshace el escalado para facilitar la interpretación. En un pipeline con otras transformaciones, necesitas tener en cuenta también sus cambios de representación.'
    ],example('Clasificar y evaluar con un Pipeline',`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import (confusion_matrix, precision_score,
    recall_score, log_loss, brier_score_loss)

rng = np.random.default_rng(42)
X = np.column_stack((rng.uniform(0, 10, 240),
                     rng.integers(0, 11, 240)))
p_real = 1 / (1 + np.exp(-(-5 + 0.7*X[:, 0] + 0.25*X[:, 1])))
y = rng.binomial(1, p_real)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
modelo.fit(X_train, y_train)
pred = modelo.predict(X_test)
p = modelo.predict_proba(X_test)[:, 1]

print("Train/test:", len(X_train), len(X_test))
print("Clases:", modelo.classes_)
print("Accuracy:", round(modelo.score(X_test, y_test), 3))
print("Precision:", round(precision_score(y_test, pred, zero_division=0), 3))
print("Recall:", round(recall_score(y_test, pred, zero_division=0), 3))
print("Matriz [[TN, FP], [FN, TP]]:", confusion_matrix(y_test, pred))
print("Log loss:", round(log_loss(y_test, p), 3))
print("Brier:", round(brier_score_loss(y_test, p), 3))
escala = modelo.named_steps["standardscaler"]
reg = modelo.named_steps["logisticregression"]
m = reg.coef_[0] / escala.scale_
b = reg.intercept_[0] - m @ escala.mean_
print("Coeficientes m por hora y ejercicio:", m.round(3))
print("Término b original:", round(b, 3))
print("Probabilidades de [7 horas, 5 ejercicios]:",
      modelo.predict_proba([[7, 5]]).round(3))`)),
    section('referencias','Resumen de interpretación y referencias',[
      'Para leer una logística, identifica primero la clase positiva y las unidades de X. Después interpreta el signo de cada coeficiente mⱼ, su efecto sobre los log-odds y el factor e^mⱼ sobre las odds. La probabilidad de una fila se calcula aplicando la sigmoide a la suma completa.',
      'Para evaluar, combina resultados sobre etiquetas con resultados sobre probabilidades. Revisa el umbral utilizado, el número de observaciones por clase, el conjunto de evaluación y una baseline. Una métrica aislada deja parte del comportamiento sin describir.',
      sources(
        ['scikit-learn · regresión logística','https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression'],
        ['scikit-learn · LogisticRegression','https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html'],
        ['scikit-learn · log_loss','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html'],
        ['scikit-learn · Brier score','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html'],
        ['scikit-learn · clasificación y métricas','https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics'],
        ['scikit-learn · preprocesamiento y escalado','https://scikit-learn.org/stable/modules/preprocessing.html']
      )
    ])
  ]
}
