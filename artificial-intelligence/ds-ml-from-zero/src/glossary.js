export const glossary = [
  ['trabajo', 'Datos y trabajo habitual', [
    ['Experimento','Una comparación que puedes repetir. Por ejemplo, entrenas una vez con superficie y otra con superficie y barrio. Si guardas las mismas viviendas de validación y la misma métrica, puedes medir qué aporta el barrio.'],
    ['Dataset','Conjunto de datos que estudias. Por ejemplo, una tabla de anuncios descargada el lunes. La fecha y qué representa cada fila importan si quieres repetir el análisis.'],
    ['Característica · feature','Variable de entrada de un modelo, como la superficie de una vivienda.'],
    ['Etiqueta · label, target','Respuesta de referencia en aprendizaje supervisado, como el precio de venta que se intenta predecir.'],
    ['Época · epoch','Una pasada completa por los datos de entrenamiento.'],
    ['Lote · batch','Grupo de ejemplos procesados juntos. En entrenamiento suele usarse para calcular una actualización.'],
    ['Validación','Evaluación que guía la selección de modelos, umbrales e hiperparámetros.'],
    ['Test o prueba','Datos reservados para estimar el rendimiento una vez cerradas las decisiones de modelado.'],
    ['Sobreajuste · overfitting','El modelo se adapta a particularidades del entrenamiento que perjudican su rendimiento en datos nuevos.'],
    ['Pipeline','Secuencia de operaciones de preparación, transformación y predicción.'],
    ['Drift','Cambio en el tiempo de la distribución de los datos o de la relación entre las entradas y el objetivo.'],
    ['Semilla · seed','Valor que inicializa un generador pseudoaleatorio y permite repetir su secuencia bajo las mismas condiciones.']
  ]],
  ['modelo', 'Cómo aprende un modelo', [
    ['Modelo','Función que transforma entradas en estimaciones o decisiones.'],
    ['Parámetro','Valor aprendido durante el entrenamiento, como un peso de una regresión.'],
    ['Hiperparámetro','Elección que configura el modelo o su entrenamiento, como la profundidad máxima de un árbol.'],
    ['Entrenamiento','Proceso de ajustar los parámetros con datos o experiencias.'],
    ['Inferencia','En ML, usar el modelo entrenado para predecir, como estimar el precio de un anuncio nuevo. En estadística, usar una muestra para sacar conclusiones sobre la población de la que procede.'],
    ['Pérdida · loss','Función que penaliza la discrepancia entre la salida y el objetivo.'],
    ['Gradiente','Vector de derivadas parciales que describe cómo varía una función al cambiar cada parámetro.'],
    ['Objetivo · target','Valor hacia el que se ajusta una estimación. En refuerzo puede incluir una recompensa y una estimación futura.'],
    ['Bootstrapping','En refuerzo, actualizar una estimación apoyándose en otra estimación. En estadística, el bootstrap remuestrea con reemplazo para estudiar la variabilidad.'],
    ['Baseline','En un experimento, referencia sencilla que se intenta superar. En gradientes de política, valor de referencia que puede restarse al retorno para reducir la varianza.']
  ]],
  ['evaluacion', 'Cómo leer un resultado', [
    ['Residuo', 'Valor observado menos predicción. Si la venta fue de 180 k€ y estimaste 170, el residuo es +10 k€. El signo indica que te quedaste corto.'],
    ['MAE y RMSE', 'Dos formas de resumir errores en la unidad del objetivo. El MAE promedia las distancias absolutas. El RMSE eleva al cuadrado antes de promediar y toma la raíz al final, de modo que un gran fallo pesa más.'],
    ['Umbral de decisión', 'Punto de corte para convertir una puntuación en una acción. Con un corte de 0,7, una probabilidad de 0,65 queda por debajo y una de 0,8 lo supera.'],
    ['Exactitud · accuracy', 'Proporción de aciertos entre todos los casos evaluados. Acertar los 95 negativos y pasar por alto los cinco positivos da un 95 % de exactitud.'],
    ['Precisión · precision', 'De los casos que anunciaste como positivos, cuántos lo eran. Si emites diez alertas y ocho son duplicados, tu precisión es 8/10.'],
    ['Sensibilidad · recall', 'De todos los positivos reales, cuántos encontraste. Si había doce duplicados y encontraste ocho, tu sensibilidad es 8/12.'],
    ['Fuga de información', 'Información de la evaluación o del futuro se cuela en el ajuste. Por ejemplo, usar el precio de venta por m² para predecir el propio precio de venta.']
  ]],
  ['refuerzo', 'Interacción y aprendizaje por refuerzo', [
    ['Agente','Sistema que escoge acciones según una política.'],
    ['Entorno','Mundo o simulador que responde a las acciones. En un laberinto, sus paredes determinan si un movimiento te permite avanzar.'],
    ['Estado · s','Situación del sistema en un instante.'],
    ['Observación','Información sobre el estado que recibe el agente. Puede ser parcial.'],
    ['Acción · a','Decisión que el agente ejecuta en el entorno.'],
    ['Paso · step','Una interacción en la que el agente ejecuta una acción y recibe una recompensa y una nueva observación.'],
    ['Episodio','Un intento completo. En un laberinto empieza al colocar al agente en la entrada y termina cuando sale o se alcanza el límite de pasos.'],
    ['Política · π','Regla o distribución que determina cómo se eligen las acciones.'],
    ['Recompensa · r','Señal que devuelve el entorno tras una acción. En un laberinto puedes dar un punto al llegar a la salida.'],
    ['Retorno · G','Suma de recompensas futuras, ponderadas por el descuento.'],
    ['Valor de estado · V(s)','Retorno esperado al partir del estado s y seguir una política.'],
    ['Valor de acción · Q(s,a)','Retorno esperado al elegir a en s y continuar según una política.']
  ]],
  ['simbolos', 'Símbolos frecuentes', [
    ['α · alfa','En un contraste, nivel de significación elegido de antemano (por ejemplo, 0,05). En optimización, algunos textos usan α para la tasa de aprendizaje. En este cuaderno la escribimos η.'],
    ['γ · gamma','Factor de descuento que pondera las recompensas futuras.'],
    ['ε · épsilon','Probabilidad de explorar en una política épsilon-voraz.'],
    ['θ · theta','Parámetros de un modelo o de una política.'],
    ['δ · delta','En aprendizaje por diferencia temporal (TD), error entre el objetivo de actualización y la estimación actual.'],
    ['ŷ · y estimada','Predicción de la variable objetivo y.'],
    ['∇ · nabla','Operador que representa el gradiente de una función.'],
    ['Σ · sumatorio','Suma de los términos indicados por un índice. En la fórmula de la media indica que sumamos todos los valores antes de dividir entre su número.'],
    ['η · eta','Tasa de aprendizaje. Multiplica el gradiente para fijar el tamaño de cada actualización.'],
    ['ȳ · y media','Promedio de los valores observados del objetivo en el conjunto que estás describiendo.'],
    ['λ · lambda','En PCA puede representar un autovalor. En regularización indica cuánto pesa la penalización. La fórmula te dice qué papel tiene.']
  ]]
]
