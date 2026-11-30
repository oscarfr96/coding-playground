export const glossary = [
  ['trabajo', 'Datos y trabajo habitual', [
    ['Experimento','Prueba documentada de una hipótesis. Registra datos, partición, configuración y métrica para comparar resultados. Por ejemplo, medir si añadir el barrio reduce el error sobre las mismas viviendas de validación.'],
    ['Dataset','Conjunto de observaciones recopiladas para un análisis. Conviene registrar su origen, versión y unidad de observación.'],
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
    ['Inferencia','Uso de un modelo ya ajustado para obtener una predicción o una decisión.'],
    ['Pérdida · loss','Función que penaliza la discrepancia entre la salida y el objetivo.'],
    ['Gradiente','Vector de derivadas parciales que describe cómo varía una función al cambiar cada parámetro.'],
    ['Objetivo · target','Valor hacia el que se ajusta una estimación. En refuerzo puede incluir una recompensa y una estimación futura.'],
    ['Bootstrapping','En refuerzo, actualizar una estimación apoyándose en otra estimación. En estadística, el bootstrap remuestrea con reemplazo para estudiar la variabilidad.'],
    ['Baseline','En un experimento, referencia sencilla que se intenta superar. En gradientes de política, valor de referencia que puede restarse al retorno para reducir la varianza.']
  ]],
  ['refuerzo', 'Interacción y aprendizaje por refuerzo', [
    ['Agente','Sistema que escoge acciones según una política.'],
    ['Entorno','Mundo o simulador que responde a las acciones del agente.'],
    ['Estado · s','Situación del sistema en un instante.'],
    ['Observación','Información sobre el estado que recibe el agente. Puede ser parcial.'],
    ['Acción · a','Decisión que el agente ejecuta en el entorno.'],
    ['Paso · step','Una interacción en la que el agente ejecuta una acción y recibe una recompensa y una nueva observación.'],
    ['Episodio','Secuencia de pasos desde el inicio de un intento hasta que termina.'],
    ['Política · π','Regla o distribución que determina cómo se eligen las acciones.'],
    ['Recompensa · r','Señal inmediata que devuelve el entorno tras una acción.'],
    ['Retorno · G','Suma de recompensas futuras, ponderadas por el descuento.'],
    ['Valor de estado · V(s)','Retorno esperado al partir del estado s y seguir una política.'],
    ['Valor de acción · Q(s,a)','Retorno esperado al elegir a en s y continuar según una política.']
  ]],
  ['simbolos', 'Símbolos frecuentes', [
    ['α · alfa','Tasa de aprendizaje. Controla el tamaño de las actualizaciones.'],
    ['γ · gamma','Factor de descuento que pondera las recompensas futuras.'],
    ['ε · épsilon','Probabilidad de explorar en una política épsilon-voraz.'],
    ['θ · theta','Parámetros de un modelo o de una política.'],
    ['δ · delta','En aprendizaje por diferencia temporal (TD), error entre el objetivo de actualización y la estimación actual.'],
    ['ŷ · y estimada','Predicción de la variable objetivo y.'],
    ['∇ · nabla','Operador que representa el gradiente de una función.'],
    ['Σ · sumatorio','Suma de los términos indicados por un índice.']
  ]]
]
