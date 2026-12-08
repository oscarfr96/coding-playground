import React, {useState} from 'react'

const groups = [
  {id:'python-tablas', title:'Python y pandas', rows:[
    ['Conservar filas que cumplen una condición', 'df.loc[df["m2"] >= 60]', 'Selecciona por una condición sobre la columna, con el límite incluido.', '#/python/pandas'],
    ['Medir ausencias por columna', 'df.isna().mean()', 'Devuelve una proporción entre 0 y 1 por columna. Multiplica por 100 para expresarla como porcentaje.', '#/eda/inspeccion'],
    ['Resumir por grupo', 'df.groupby("barrio")["m2"].median()', 'Calcula la mediana de la superficie para cada barrio.', '#/python/resumen'],
    ['Inspeccionar la escala y el centro', 'df.describe()', 'Lee count, mean, std y los cuartiles antes de comparar columnas.', '#/eda/describe']
  ]},
  {id:'estadistica-resumen', title:'Estadística y exploración', rows:[
    ['Resumir una distribución con extremos', 'mediana e IQR = Q3 − Q1', 'La mediana describe el centro. El IQR mide el ancho de la mitad central.', '#/estadistica/dispersion'],
    ['Señalar posibles atípicos', 'Q1 − 1,5 × IQR / Q3 + 1,5 × IQR', 'Revisa valores fuera de esos dos límites y comprueba su origen antes de decidir qué hacer con ellos.', '#/eda/atipicos'],
    ['Medir asociación lineal', 'df[["m2", "hab"]].corr()', 'Pearson resume la asociación lineal. Mira también la nube de puntos y sus extremos.', '#/eda/correlacion'],
    ['Entender una alerta', 'P(duplicado | alerta)', 'Divide las alertas acertadas entre todas las alertas, incluidas las falsas.', '#/estadistica/bayes']
  ]},
  {id:'evaluacion-puesta-en-uso', title:'Modelos y evaluación', rows:[
    ['Separar entrenamiento, validación y prueba', 'fit(X_train, y_train)', 'Ajusta el preprocesamiento y el modelo con entrenamiento. Decide con validación y mide el resultado final con prueba.', '#/regresion-lineal/particion'],
    ['Leer el error en las unidades del objetivo', 'MAE = media(|y − ŷ|)', 'Si el objetivo es un precio en euros, el MAE también se interpreta en euros.', '#/regresion-lineal/metricas'],
    ['Elegir qué casos reciben una alerta', 'predict_proba(X) y umbral', 'Bajar el umbral permite detectar más positivos y también puede aumentar las falsas alertas.', '#/regresion-logistica/umbral'],
    ['Llevar un modelo a una API', 'pipeline + versión del artefacto', 'Usa las mismas transformaciones al entrenar y al predecir. Guarda la versión que produjo cada respuesta.', '#/extra/api-produccion']
  ]}
]

const normalize = text => text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default function QuickReference() {
  const [query, setQuery] = useState('')
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const matches = groups.map(group => ({
    ...group,
    rows: group.rows.filter(([task, expression, note]) => {
      const text = normalize([group.title, task, expression, note].join(' '))
      return words.every(word => text.includes(word))
    })
  })).filter(group => group.rows.length)
  const count = matches.reduce((total, group) => total + group.rows.length, 0)

  return <article className="reading quick-reference">
    <h1>Hoja de consulta</h1>
    <p className="lead">Comandos, fórmulas y criterios para usar mientras trabajas. Cada entrada te lleva al ejemplo completo.</p>
    <label className="reference-filter">Filtrar la hoja <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Busca «mediana», «umbral» o «pandas»"/></label>
    <p className="reference-count" role="status">{count === 1 ? '1 entrada' : count + ' entradas'}</p>
    {matches.map(group => <section key={group.id} aria-labelledby={group.id} className="reference-group">
      <h2 id={group.id}>{group.title}</h2>
      <dl>{group.rows.map(([task, expression, note, href]) => <div key={task}>
        <dt><a href={href}>{task} <span aria-hidden="true">↗</span></a></dt>
        <dd><code>{expression}</code><p>{note}</p></dd>
      </div>)}</dl>
    </section>)}
  </article>
}
