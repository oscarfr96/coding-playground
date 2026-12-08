import {example} from './example.js'

const section=(id,title,theory,details={})=>({id,title,theory,...details})
const notes=(name,...entries)=>({kind:'library',name,entries})
const steps=(...items)=>({kind:'steps',items})
const formula=(expression,description)=>({kind:'formula',expression,description})
const visual=(type,title,search)=>({kind:'visual',family:'models',type,title,search})
const sources=(...links)=>({kind:'sources',links})

const evaluation = [
  "Piensa en la próxima vivienda que llegará al portal. Cuando des su precio aún no conocerás la venta. Para ensayar esa situación, aparta algunas viviendas con precio conocido y tapa sus precios hasta la evaluación. A la capacidad de acertar también con casos nuevos la llamamos **generalización**.",
  "Una división **80/20** deja unas 80 de cada 100 filas para aprender (**entrenamiento** o train) y reserva las otras 20 para la **prueba** o test. Si hay pocos datos, veinte casos pueden dar una estimación muy imprecisa. El reparto depende de la pregunta y de cuántas observaciones tengas.",
  "¿Vas a probar varias ideas y quedarte con la mejor? Haz esas comparaciones en **validación**, dentro de los datos de entrenamiento. Puedes separar una parte o turnar grupos de filas mediante validación cruzada. Si eliges qué cambiar mirando los resultados del test, ese test ya participa en el diseño.",
  'Hay **fuga de información** cuando el entrenamiento accede a información que faltaría al predecir un caso nuevo. Ajusta imputadores, escaladores y selección de variables ^^usando solo entrenamiento^^. Un Pipeline ayuda a aplicar el mismo proceso a los demás datos.'
]

export const linearChapter={
  id:'regresion-lineal',number:'04',short:'Regresión lineal',title:'Regresión lineal simple y múltiple',
  description:'El portal te pide un primer estimador de precios. Ajusta una recta, explica qué aporta la superficie y mide cuánto falla con viviendas que quedaron fuera del entrenamiento.',
  sections:[
    section('que-predice','Qué predice y qué tipos de datos utiliza',[
      "Un anuncio nuevo solo te dice que la casa mide 80 m². En tu libreta tienes superficies y precios de otras viviendas ya vendidas. ¿Qué precio estimarías para esta? La **regresión lineal** aprende una regla a partir de esos ejemplos con respuesta conocida. Por eso pertenece al **aprendizaje supervisado**. Llamaremos **X** a lo que sabes al predecir e **y** a la cantidad que quieres estimar.",
      'Un dato **continuo** representa una medida que conceptualmente admite valores intermedios, como superficie o temperatura. Un dato **discreto** toma valores separados, como el número de habitaciones. La precisión con la que se guarda una medida continua depende del instrumento y del formato.',
      "El barrio también puede ayudar a estimar el precio. ¿Cómo metes «Centro» en una fórmula? Puedes crear una columna que valga 1 para las viviendas del Centro y 0 para las demás. Ese tipo de columna es un **indicador**. `OneHotEncoder` construye indicadores a partir de categorías.",
      "Superficie, habitaciones y barrio describen la vivienda. El precio es el **objetivo** que intentas predecir. Conviene fijar desde el principio las unidades de ambos lados. Si entrenas con metros cuadrados y después introduces pies cuadrados, la fórmula seguirá dando un número y la tasación perderá su sentido.",
      notes('Familia y usos',
        ['Regresión simple','Utiliza una característica para estimar un objetivo numérico. Permite visualizar la relación mediante una recta.'],
        ['Regresión múltiple','Combina dos o más características para estimar un mismo objetivo.'],
        ['Modelo paramétrico y lineal','Resume la relación mediante un número fijo de coeficientes. La predicción es lineal respecto a esos coeficientes.']),
      'En este capítulo, los precios didácticos se expresan en **miles de euros (k€)**. Una predicción de 180 significa 180000 €. Las unidades acompañarán a los coeficientes y a las métricas.'
    ]),
    section('recta','La recta, la pendiente y el término independiente',[
      "Dibuja los metros cuadrados en horizontal y el precio en vertical. Coloca un punto por venta. Si los puntos suben hacia la derecha, una recta ascendente puede servir de primera aproximación. Para leer el precio de una casa de 80 m², busca el 80 en el eje horizontal, sube hasta la recta y lee la altura. La siguiente fórmula hace ese mismo recorrido.",
      formula('Y = mX + b','Multiplica la entrada X por la pendiente m y suma el término independiente b para obtener la predicción Y.'),
      'La **pendiente m** indica cuánto cambia Y cuando X aumenta una unidad. Si el precio se mide en k€ y la superficie en m², m = 2 significa que añadir un m² incrementa la predicción en 2 k€, equivalentes a 2000 €.',
      "El **término independiente b**, o intercepto, coloca la recta en vertical. Con b = 30, el lápiz toca el eje vertical a la altura de 30 k€. Esa es la cifra que daría la fórmula para cero metros. En la tabla solo tenemos viviendas de tamaño positivo, así que ese cruce sirve para situar la recta y queda fuera de lo que hemos observado.",
      "Puedes leer la pendiente con dos puntos de la recta. Si al avanzar de 60 a 80 m² la estimación sube 40 k€, ^^el cambio por metro es 40/20 = 2 k€/m²^^. Esta razón se escribe ΔY/ΔX. El aspecto de la inclinación depende de la escala que elijas al dibujar los ejes.",
      'Con la fórmula Y = 2X + 30, una superficie X = 80 m² produce Y = 2 × 80 + 30 = 190 k€. Una pendiente positiva hace crecer la predicción, una negativa la reduce y una pendiente cero deja la predicción constante.',
      'En las fórmulas de error utilizaremos **y** para el valor real y **ŷ**, que se lee «y estimada», para la predicción obtenida mediante mX + b. Esto permite distinguir las dos cantidades al compararlas.',
      visual('line','Mover la recta y ver sus residuos','pendiente intercepto término independiente tangente residuo mínimos cuadrados coeficientes'),
      'El botón de ajuste calcula la solución de **mínimos cuadrados ordinarios** para los puntos de la figura. Mover la recta manualmente permite observar cómo varían las distancias verticales a los datos.'
    ]),
    section('residuos','Residuos y error cuadrático',[
      "Si una vivienda se vende por 100 k€ y tu recta predecía 90 k€, te quedaste corto en 10 k€. Ese hueco vertical entre el punto y la recta es el **residuo**. Lo calculamos como ^^valor observado menos predicción^^. Si hubieras predicho 120 k€, el residuo sería −20 k€ y el signo te diría que te pasaste.",
      formula('eᵢ = yᵢ − ŷᵢ       Error cuadrático = eᵢ²','La distancia vertical entre el punto y la recta se eleva al cuadrado.'),
      'Elevar al cuadrado hace que cada contribución al error sea positiva o cero. Así, un residuo positivo y otro negativo no se compensan al agregarlos. Además, **duplicar un error multiplica su cuadrado por cuatro**. Esto da más peso a las discrepancias grandes.',
      'Mínimos cuadrados elige los coeficientes que minimizan la suma de los errores cuadrados de entrenamiento. Para un conjunto fijo de n observaciones, minimizar esa suma o su media conduce a los mismos coeficientes.',
      visual('squared','Cómo un error grande domina la suma','error cuadrático residuos ventas predicción suma cuadrados MSE 3250'),
      'En el ejemplo inicial, los residuos son 10, −20, 50 y −100. Sus cuadrados suman 13000. Dividir entre cuatro da un MSE de 3250. La última observación aporta 10000 a esa suma.'
    ]),
    section('metricas','MSE, RMSE, MAE y la escala del objetivo',[
      "Dos modelos pueden equivocarse lo mismo en promedio y repartir los errores de maneras muy distintas. Imagina dos tasaciones con errores absolutos de 10 y 10 k€, frente a otras dos con errores de 0 y 20 k€. En ambos pares el **error absoluto medio** es 10 k€. Al elevar al cuadrado y promediar, ^^el primer par da 100 k€² y el segundo, 200 k€²^^. Esa segunda cuenta se llama **error cuadrático medio** o MSE.",
      formula('MSE = (1/n) Σᵢ₌₁ⁿ (yᵢ − ŷᵢ)²','Se calcula sobre un conjunto de predicciones y sus objetivos observados.'),
      "Un RMSE de 100 € significa cosas distintas al tasar una casa de 300 000 € y al poner precio a un libro de 15 €. Mira siempre la unidad. Si expresas los precios en miles de euros, el RMSE se divide por mil y el MSE por un millón, porque eleva el error al cuadrado.",
      notes('Métricas y unidades',
        ['MAE = media(|y − ŷ|)','Error absoluto medio. Se expresa en la misma unidad del objetivo y es menos sensible a errores extremos que el error cuadrático.'],
        ['MSE = media((y − ŷ)²)','Se expresa en unidades al cuadrado. Para precios en euros, su unidad es €².'],
        ['RMSE = √MSE','Recupera la unidad original. Conserva la penalización cuadrática de los errores grandes.']),
      'Para juzgar un modelo, calcula métricas en test y compáralas con una **baseline**, como predecir siempre la media de entrenamiento. Define también qué error resulta tolerable para el uso previsto.',
      "Si la recta mejora poco la referencia, vuelve a las viviendas donde más falla. Quizá pertenecen al mismo barrio o hay metros anotados en otra unidad. Un resumen de errores te dice dónde empezar a mirar. Las fichas te ayudan a entender lo ocurrido."
    ]),
    section('varianza-r2','Varianza, baseline y R²',[
      "¿Cuánto aciertas si das siempre el mismo precio? Empieza colocando una línea horizontal a la altura de la media. En el gráfico de abajo la media es 100. Las distancias verticales de los puntos a esa línea son las mismas que usas para calcular la **varianza**. Esa coincidencia explica por qué el error de una predicción constante puede servir de referencia.",
      formula('Var(y) = (1/n) Σ(yᵢ − ȳ)²','Aquí tratamos los valores observados como el conjunto completo y usamos divisor n. Para estimar varianza muestral suele usarse n − 1.'),
      'Si predices exactamente la media de los mismos datos que estás evaluando, el MSE coincide con su varianza con divisor n. En test, una baseline debe utilizar la **media aprendida en train**, que puede diferir de la media de test.',
      visual('variance','Varianza y error de una predicción constante','varianza media baseline MSE sesgo dispersión divisor n'),
      'El **coeficiente de determinación R²** compara la suma de errores cuadrados con la dispersión de y alrededor de su media en el conjunto evaluado.',
      formula('R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²','La fórmula supone que el objetivo evaluado tiene variación.'),
      'Un R² de 1 indica predicciones perfectas en esos datos. Cero corresponde al error de predecir su media. Puede ser negativo cuando el modelo produce un error mayor que esa referencia. Un R² de 0.72 expresa una reducción del 72 % en la suma cuadrática frente a esa referencia, dentro del conjunto evaluado.',
      {kind:'check', question:'¿Cómo puede salir un R² negativo en viviendas nuevas?', answer:'Supón que en prueba hay dos precios, 90 y 110. Su media es 100 y usarla como referencia da una suma de errores cuadrados de 200. Un modelo que predice 80 para ambos suma 100 + 900 = 1000. Por eso R² = 1 − 1000/200 = −4. La media del test sirve aquí para definir la métrica. Una referencia que tengas que desplegar debe aprender su valor en entrenamiento.'},
      'R² necesita al menos dos observaciones y su fórmula tiene denominador cero cuando y es constante. scikit-learn aplica convenciones para algunos de esos casos. Comprueba el tamaño y la variación de la muestra antes de interpretar el resultado.',
      'La varianza de los datos, la variabilidad de los coeficientes entre muestras y el R² describen aspectos distintos. Un coeficiente inestable puede variar mucho al cambiar las observaciones de entrenamiento, incluso si el ajuste de una muestra parece bueno.'
    ]),
    section('multiple','Dos o más variables y coeficientes parciales',[
      "Dos viviendas miden 80 m² y una tiene una habitación más. Con la recta de una sola entrada recibirían el mismo precio. Una **regresión lineal múltiple** permite que cuente también esa diferencia. Cada entrada aporta una cantidad y al final sumamos todas. Con dos entradas, puedes imaginar el precio como la altura de un plano sobre dos ejes, superficie y habitaciones.",
      formula('Y = m₁X₁ + m₂X₂ + … + mₚXₚ + b','b es el término independiente. Cada coeficiente mⱼ representa el cambio por unidad de su variable manteniendo las demás constantes.'),
      'Para Y = 2·superficie + 15·habitaciones + 20, el término b es 20 k€, el coeficiente m₁ de superficie es 2 k€/m² y el coeficiente m₂ de habitaciones es 15 k€/habitación. Una vivienda de 80 m² con tres habitaciones tiene una predicción de 225 k€.',
      'El coeficiente de habitaciones compara viviendas con la **misma superficie** y una habitación adicional según la relación del modelo. Ese cambio puede ser poco realista en parte de los datos. Comprueba qué combinaciones aparecen en la muestra.',
      visual('multiple','Sumar las contribuciones de dos variables','regresión múltiple plano coeficientes parciales mantener constantes habitaciones superficie'),
      'Una asociación predictiva requiere cuidado al interpretarla como causa. La **multicolinealidad**, o relación fuerte entre características, puede hacer que distintas combinaciones de coeficientes produzcan predicciones similares. Esto dificulta interpretar cada coeficiente por separado.',
      "Un coeficiente de 15 por habitación parece mayor que uno de 2 por metro cuadrado. ¿Qué ocurre si mides la superficie en centenas de metros cuadrados? El segundo coeficiente pasa a ser 200 y las predicciones son las mismas. Por eso necesitas las unidades para interpretar cada peso. Tras estandarizar, una unidad representa una desviación típica de la característica.",
      'Aquí usamos un solo objetivo y varias entradas. Un problema con varios objetivos simultáneos también necesita especificar qué representa cada salida.'
    ],example('Ajustar dos características con scikit-learn',`import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[40, 1], [55, 3], [70, 2],
              [90, 3], [110, 4], [125, 2]])
y = 20 + 2*X[:, 0] + 15*X[:, 1]
modelo = LinearRegression().fit(X, y)
print("Coeficientes:", modelo.coef_.round(2))
print("Intercepto:", round(modelo.intercept_, 2))
print("Predicción:", modelo.predict([[80, 3]]))`,
      'Los seis precios se construyeron exactamente con 2 k€ por m², 15 k€ por habitación y 20 k€ de base. El ajuste recupera esa regla. Para 80 m² y tres habitaciones suma 160 + 45 + 20 = 225 k€.')),
    section('particion','Generalización y división 80/20',[
      ...evaluation,
      visual('split','Reservar observaciones antes de ajustar','generalización train test validación 80 20 dataset fuga de información'),
      'Una partición aleatoria funciona cuando los ejemplos se pueden repartir de esa forma sin introducir dependencias indebidas. Para series temporales, ^^respeta el orden cronológico^^. Si varias filas pertenecen a una misma persona, vivienda o empresa, considera una división por grupos.',
      'El **sobreajuste** aparece cuando el modelo aprovecha detalles del entrenamiento que perjudican su comportamiento con datos nuevos. Un error bajo en train y mucho mayor en test puede ser una señal. Un modelo demasiado rígido también puede fallar en ambos conjuntos.',
      'Reservar el 20 % sirve para evaluar la generalización. La calidad de esa evaluación depende de que los datos representen el uso futuro. Cambios de población, de medición o de contexto pueden alterar el rendimiento.'
    ]),
    section('sklearn','fit, predict, score y evaluación completa',[
      "En scikit-learn vas a repetir un gesto sencillo. Con `fit` le enseñas al modelo viviendas junto a sus precios. Con `predict` le das solo las características de otras viviendas y recibes estimaciones. Al final destapas los precios reales para ver cuánto te has desviado.",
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
print("80 m²:", modelo.predict([[80]]).round(2), "k€")`,
      'Para 80 m², la recta estima unos 190,62 k€. El ruido añadido al crear los precios explica que la pendiente aprendida se acerque a 2 sin coincidir exactamente. En las 20 viviendas reservadas, el MAE es 8,62 k€ y el MSE baja de unos 4815 a 124 k€² al usar la superficie.')),
    section('revision','Qué revisar antes de utilizar una regresión',[
      steps(
        '**Representación.** Revisa unidades, ausencias, duplicados y la codificación de categorías. Guarda las transformaciones en un Pipeline cuando proceda.',
        '**Residuos.** Inspecciona si aparecen curvas, grupos o dispersión creciente. Pueden revelar estructura que el modelo deja sin representar.',
        '**Dominio de uso.** Predicciones fuera del rango de entrenamiento son extrapolaciones. Una recta puede producir precios negativos o magnitudes poco plausibles.',
        '**Comparación.** Evalúa contra una baseline con las mismas filas de test y las mismas unidades. Analiza también el error por subgrupos relevantes.',
        '**Complejidad.** Si los coeficientes son inestables, revisa variables redundantes. Ridge o Lasso introducen regularización y se ajustan mediante validación.',
        '**Interpretación.** Para intervalos, pruebas sobre coeficientes o inferencias causales, estudia los supuestos y el diseño del análisis que los justifican.'
      ),
      "Antes de usar la recta para una tasación, dibuja los residuos frente a las predicciones. Si forman un abanico, podrías estar acertando con los pisos baratos y fallando por mucho en los caros. Mira entonces los errores por franjas de precio. Para construir intervalos o contrastar coeficientes tendrás que justificar además los supuestos sobre los errores y la independencia de los datos.",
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
  description:'A veces una predicción decide quién recibe un aviso. Aprende a estimar probabilidades, elegir un punto de corte y contar cuántos aciertos, falsas alertas y casos sin detectar deja esa decisión.',
  sections:[
    section('que-clasifica','Qué clasifica y a qué familia pertenece',[
      "Hasta aquí pedías al modelo una cantidad, como el precio de una casa. Ahora cambia la pregunta. Con las horas de estudio y los ejercicios de una persona, ¿qué probabilidad estimarías de que apruebe? Conocemos dos posibles resultados del examen. La **regresión logística** aprende de ejemplos con esas categorías y se usa para **clasificar**.",
      "En este ejemplo guardaremos un aprobado como 1 y un suspenso como 0. Esas cifras identifican las dos clases. Podemos medir horas con decimales y contar ejercicios enteros. Ambas características aportan información sobre la misma pregunta.",
      'Codificar una clase como 1 permite trabajar con ella numéricamente, conservando su significado de categoría. La **probabilidad p** estimada es un número continuo entre 0 y 1. La **etiqueta predicha** se obtiene al aplicar una regla de decisión a esa probabilidad.',
      "La logística comparte con la recta una forma de combinar características. Suma el aporte de las horas, el de los ejercicios y una parte fija. Después convierte la suma en probabilidad. Esta construcción pertenece a la familia de los **modelos lineales generalizados**. En el siguiente gráfico podrás recorrer los dos pasos.",
      "Usaremos exámenes inventados para que puedas cambiar una cifra y seguir su efecto. Para orientar a estudiantes reales, tendrías que comprobar a quién representa la muestra y qué consecuencias tendría para una persona una predicción equivocada."
    ]),
    section('sigmoide','De la combinación lineal a la probabilidad',[
      "Prueba primero la recta que ya conoces. Podría dar una puntuación de −4 para una persona y de 1,6 para otra. Esas cifras se pueden ordenar, pero ninguna de las dos sirve tal cual como probabilidad. La **sigmoide** convierte la puntuación **z** en ^^un valor entre 0 y 1^^ sin cambiar el orden de las personas.",
      formula('z = mX + b','Con una característica, m indica cuánto cambia la puntuación z por unidad de X y b es el término independiente.'),
      formula('z = m₁X₁ + m₂X₂ + … + mₚXₚ + b','Con varias características se suman sus contribuciones, manteniendo un coeficiente para cada entrada.'),
      formula('p = 1 / (1 + e⁻ᶻ)','p representa P(y = 1 | X). Una puntuación z = 0 produce p = 0.5.'),
      "En la recta, una hora más siempre añade la misma cantidad a z. En el gráfico de probabilidad ese mismo paso puede cubrir un tramo largo cerca del centro o uno muy corto cerca de los extremos. Mueve las horas primero cerca de cinco y después cerca de diez para verlo.",
      'Con z muy negativa, p se acerca a cero. Con z muy positiva, p se acerca a uno. El símbolo e representa la base de los logaritmos naturales, aproximadamente 2.718.',
      'Con m = 0.8 y b = −4, la fórmula es z = 0.8·horas − 4. Estudiar cinco horas produce z = 0 y una probabilidad de 0.5. Con siete horas, z = 1.6 y p es aproximadamente 0.832. Es una relación ilustrativa fijada para entender la fórmula.',
      visual('sigmoid','Mover la sigmoide e interpretar una probabilidad','regresión logística sigmoide probabilidad intercepto coeficiente odds derivada tangente'),
      "Si reúnes muchos casos a los que el modelo da una probabilidad cercana a 0,8, ¿aprueban unos ocho de cada diez? Esa comparación entre probabilidad anunciada y frecuencia observada se llama **calibración**. Necesitas casos que hayan quedado fuera del ajuste para juzgarla."
    ]),
    section('coeficientes','Coeficientes, intercepto, odds y pendiente local',[
      'El **término independiente b** es la puntuación z cuando todas las características valen cero. La probabilidad de ese punto es sigmoid(b). Con b = −4 vale aproximadamente 0.018. Ese origen puede quedar lejos de las observaciones útiles.',
      'Un **coeficiente mⱼ** cambia z en mⱼ unidades al aumentar Xⱼ una unidad y mantener las demás características constantes. Su signo indica la dirección del cambio de la probabilidad de la clase 1.',
      formula('odds = p / (1 − p)       log(odds) = z       factor por unidad = e^mⱼ','Las odds comparan la probabilidad de la clase 1 con la de la clase 0.'),
      "Imagina un grupo de cinco estudiantes parecidos. Si la probabilidad de aprobar es 0,8, esperarías unos cuatro aprobados por cada suspenso. Esa relación de cuatro a uno son las **odds**. Si el coeficiente de horas vale 0,8, una hora más multiplica esa relación por exp(0,8) ≈ 2,23. Para saber cuántos puntos de probabilidad ganas hay que conocer de dónde partías.",
      'La **pendiente de la tangente a la sigmoide** respecto a Xⱼ es mⱼ·p·(1−p). Cerca de p = 0.5 el efecto local es mayor. Cerca de los extremos se reduce. Para m = 0.8 y p = 0.5, la pendiente local es 0.2 por unidad. Es una aproximación para cambios pequeños.',
      'En un problema binario de scikit-learn, revisa **classes_** para identificar qué etiqueta representa cada columna de probabilidades. Con clases [0, 1], los coeficientes describen el log-odds de la clase 1.',
      'Si usas StandardScaler, los coeficientes del estimador corresponden a las entradas estandarizadas. Una unidad equivale a una desviación estándar de esa característica de entrenamiento. Conserva la escala al interpretarlos. La correlación entre características también puede volver inestables los coeficientes.',
      'Una asociación predictiva entre horas de estudio y aprobar no identifica por sí sola un efecto causal. Otros factores y el modo de recoger los datos pueden influir en la relación observada.'
    ]),
    section('umbral','Umbral y matriz de confusión',[
      'El **umbral** convierte una probabilidad en una etiqueta. Podemos decidir clase 1 cuando p ≥ 0.5, o usar otro valor acorde con el coste de los errores. ^^El umbral se elige con validación y se evalúa después en test^^.',
      "En este ejemplo, «positivo» significa «aprueba». Lee primero una sola casilla de la matriz. Si el modelo anunció un aprobado y la persona suspendió, has encontrado un **falso positivo** (FP). Si anunció un suspenso y la persona aprobó, es un **falso negativo** (FN). Las dos casillas de la diagonal recogen los aciertos, verdaderos negativos (TN) y verdaderos positivos (TP).",
      notes('Métricas sobre etiquetas',
        ['Accuracy = (TP + TN) / n','Proporción de etiquetas acertadas. Puede ocultar un mal resultado en la clase minoritaria.'],
        ['Precision = TP / (TP + FP)','Entre los casos clasificados como positivos, qué proporción era realmente positiva.'],
        ['Recall = TP / (TP + FN)','Entre los positivos reales, qué proporción consigue detectar el modelo.'],
        ['F1 = 2·precision·recall / (precision + recall)','Media armónica de precision y recall. Conviene estudiar también la matriz y el contexto de los errores.']),
      visual('threshold','Cambiar el umbral y observar los errores','umbral matriz de confusión falsos positivos negativos accuracy precision recall F1'),
      'Al bajar el umbral, aumenta o se mantiene el número de casos clasificados como 1. Esto puede recuperar positivos y generar más falsos positivos. Si una métrica tiene denominador cero, necesitas una política explícita para comunicarla. En las celdas usamos zero_division=0.',
      {kind:'check', question:'Si bajas el umbral, ¿por qué cambian los aciertos pero el Brier queda igual?', answer:'Sigues dando la misma probabilidad a cada persona. Solo cambias dónde trazas la raya para anunciar «aprueba». Las casillas de la matriz cuentan decisiones y pueden cambiar. ^^El Brier compara directamente cada probabilidad con el resultado real^^.'},
      'En clasificación binaria con clases [0, 1], predict() elige la clase a partir de la decisión del estimador. Para fijar un umbral personalizado utiliza predict_proba() y aplica explícitamente la comparación. La igualdad exacta en el punto de corte puede depender de la convención de desempate.'
    ]),
    section('perdida','Cómo aprende y cómo medir probabilidades',[
      "Dos modelos anuncian un aprobado. El primero le da un 51 % de probabilidad y el segundo un 99 %. Si la persona suspende, los dos fallan la etiqueta, pero el segundo se mostró mucho más seguro. La **pérdida logarítmica** (log loss) tiene en cuenta esa diferencia. Al entrenar la logística se busca dar alta probabilidad a la clase que realmente ocurrió.",
      formula('Log loss = −(1/n) Σ[yᵢ log(pᵢ) + (1−yᵢ) log(1−pᵢ)]','Una probabilidad muy segura y equivocada recibe una penalización grande. Menor pérdida es mejor en los mismos datos.'),
      'Si el resultado es y = 1, predecir p = 0.9 aporta aproximadamente 0.105 a la pérdida. Predecir p = 0.1 aporta aproximadamente 2.303. Un clasificador que predice 0.5 para todos los casos binarios tiene log loss de aproximadamente 0.693 con logaritmos naturales.',
      'También puedes calcular el error cuadrático entre la etiqueta binaria y la probabilidad. En este contexto se denomina **Brier score**. Su versión binaria habitual promedia (y−p)² y va de 0 a 1. Se interpreta como una métrica de calidad probabilística.',
      formula('Brier = media((y − p)²)','Para y ∈ {0,1} y p entre 0 y 1. La normalización puede variar en extensiones multiclase.'),
      'Al hablar de MSE en logística, especifica si comparas etiquetas con probabilidades o con etiquetas predichas. Con etiquetas 0/1, el error cuadrático medio de las etiquetas predichas coincide con la proporción de errores. Esto pierde la información sobre la confianza de cada predicción.',
      "Como referencia, imagina que el 60 % del grupo de entrenamiento aprobó. Puedes dar a cada persona nueva esa misma probabilidad, 0,6, y calcular su Brier y su log loss en prueba. El modelo que usa horas y ejercicios deberá ganarse su complejidad mejorando esa referencia.",
      'LogisticRegression incorpora regularización por defecto. El hiperparámetro **C** controla su intensidad de forma inversa. Valores menores implican una regularización más fuerte en las configuraciones habituales. Selecciónalo mediante validación, teniendo en cuenta el escalado.'
    ],example('Comparar probabilidades acertadas y equivocadas',`from sklearn.metrics import log_loss, brier_score_loss

y = [1, 0]
p = «valor»
print("Log loss:", round(log_loss(y, p), 3))
print("Brier:", round(brier_score_loss(y, p), 3))`,'Probabilidades para la clase 1',[
      ['Acertadas con confianza', '[0.9, 0.1]', 'Cada caso recibe 0,9 de probabilidad para su clase real. Los errores en probabilidad tienen magnitud 0,1. Su cuadrado da un Brier de 0,01 y −ln(0,9) da una pérdida de 0,105.'],
      ['Cerca de 0.5', '[0.5, 0.5]', 'Con 0,5 para ambas clases, cada error tiene magnitud 0,5. Su cuadrado da 0,25 y la pérdida logarítmica vale −ln(0,5) ≈ 0,693.'],
      ['Equivocadas con confianza', '[0.1, 0.9]', 'La clase que ocurrió recibió ^^solo un 0,1 de probabilidad en ambos casos^^. Eso eleva la pérdida logarítmica a 2,303 y el Brier a 0,9² = 0,81.']
    ])),
    section('varianza','Qué significa la varianza en clasificación',[
      "Imagina un grupo donde casi todo el mundo aprueba y otro donde aprueba aproximadamente la mitad. Si sacas una ficha al azar, el resultado del segundo grupo es más incierto. Para una variable que vale 1 con probabilidad p y 0 en los demás casos, la media es p y la **varianza** es p(1−p).",
      formula('Y ~ Bernoulli(p)       E[Y] = p       Var(Y) = p(1−p)','La dispersión del resultado binario es máxima en p = 0.5, donde vale 0.25.'),
      'Con p = 0.9, la varianza del resultado binario es 0.09. Con p = 0.5 vale 0.25. Estas cifras describen la variabilidad de Y bajo esa distribución. Una predicción muy confiada y equivocada puede seguir siendo mala aunque p(1−p) sea pequeña.',
      'La **varianza de una característica** es otra cantidad. StandardScaler utiliza la media y dispersión de cada columna de entrenamiento para escalarla. La **variabilidad del modelo entre muestras** describe cuánto cambian sus coeficientes o predicciones si se repite el aprendizaje con otros datos.',
      'El sobreajuste y la regularización se relacionan con esta última variabilidad. La pérdida logarítmica y el Brier evalúan las probabilidades producidas. Explicitar de qué objeto hablas evita confundir varianza con error de predicción.'
    ]),
    section('particion','Generalización, estratificación y buenas prácticas',[
      'En los 240 exámenes hay dos clases. Si repartes al azar y tienes pocos aprobados, podrían caer casi todos en un mismo grupo. Interesa que tanto entrenamiento como prueba contengan suficientes ejemplos de cada resultado. Si observas varios exámenes de una misma persona y quieres predecir para personas nuevas, mantén todos sus exámenes en el mismo grupo.',
      'Para una partición aleatoria de clasificación, **stratify=y** ayuda a conservar aproximadamente la proporción de clases en train y test. Necesita suficientes observaciones de cada clase para realizar la división. Revisa también el número absoluto de positivos de test.',
      steps(
        '**Esquema.** Codifica el objetivo y confirma el significado de cada clase. Las características deben estar disponibles en el momento de predecir.',
        '**Transformaciones.** Divide antes de ajustar el escalador. Usa Pipeline para que entrenamiento y predicción compartan el preprocesamiento.',
        '**Decisión.** ^^Ajusta C y el umbral mediante validación^^. Conserva el test para medir el resultado final.',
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
      "La celda simula 240 exámenes. Genera horas y ejercicios, calcula una probabilidad de aprobar y sortea el resultado de cada persona con esa probabilidad. Por eso dos estudiantes con hábitos parecidos pueden acabar con notas distintas. La semilla fija el sorteo para que puedas repetirlo.",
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
      modelo.predict_proba([[7, 5]]).round(3))`,
      'De los 22 aprobados reales en prueba, el modelo detecta 20 y deja escapar 2. Por eso el recall es ^^20/22^^. También anuncia 7 aprobados que suspenden, así que la precisión es 20/27. Para la última persona estima aproximadamente un 72 % de probabilidad de aprobar. Esa cifra ocupa la segunda columna porque las clases salen en el orden 0, 1.')),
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
