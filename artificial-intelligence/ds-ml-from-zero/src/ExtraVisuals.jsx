import React, {useState} from 'react'
import {apiFiles} from './extra'
import {example} from './example'
import RequestJourney from './RequestJourney'
import FileTree from './FileTree'

const CodeCell = React.lazy(() => import('./CodeCell'))
function ApiFiles() {
  const [selected,setSelected] = useState(0)
  const file = apiFiles[selected]
  return <figure className="extra-visual file-explorer"><figcaption>Un archivo para cada responsabilidad</figcaption>
    <div className="ide-workbench"><FileTree selected={selected} onSelect={setSelected}/>
      <div className="ide-editor"><div className="ide-tab"><span className="python-file-icon" aria-hidden="true">py</span>{file.path.split('/').at(-1)}</div>
        <div className="ide-breadcrumb" aria-label="Ruta del archivo seleccionado">{file.path.split('/').map((part,i)=><React.Fragment key={i}>{i>0&&<span aria-hidden="true">›</span>}<span>{part}</span></React.Fragment>)}</div>
        <React.Suspense fallback={<pre>{file.code}</pre>}><CodeCell key={file.path} name={file.path} caption={file.path} code={file.code} runnable={false}/></React.Suspense>
      </div>
    </div>
    <section className="file-explanation" aria-live="polite" aria-atomic="true" aria-label={'Explicación de '+file.path}>
      <h4>{file.path}</h4>
      <p>{file.purpose}</p>
      <dl className="file-role">
        <div><dt>Su responsabilidad</dt><dd>{file.responsibility}</dd></div>
        <div><dt>Cómo colabora</dt><dd>{file.collaboration}</dd></div>
      </dl>
      <h5>Cómo leer este código</h5>
      <dl className="file-walkthrough">{file.reading.map(([expression,description])=><div key={expression}><dt><code>{expression}</code></dt><dd>{description}</dd></div>)}</dl>
      <div className="file-example"><h5>En este ejemplo</h5><p>{file.example}</p></div>
    </section>
    <p className="visual-hint">Selecciona un archivo para consultar su código y su explicación. Ejemplo para ejecutar en tu equipo.</p>
  </figure>
}
const responsibilities = [
  {
    title:'Entrada HTTP',file:'api/v1/tasaciones.py',action:'Recibir y responder',
    responsibility:'El router recibe la petición validada, llama al servicio y convierte el resultado en una respuesta HTTP.',
    cohesion:'La ruta, el contrato de entrada y los códigos de respuesta se ocupan del mismo límite de comunicación con el cliente.',
    coupling:'El router conoce los argumentos y el resultado de servicio.estimar(). Un cambio en ese contrato puede exigir actualizar la llamada.',
    code:'precio = servicio.estimar(entrada.superficie_m2, entrada.zona)'
  },
  {
    title:'Regla de tasación',file:'services/tasacion.py',action:'Calcular el importe',
    responsibility:'El servicio obtiene la tarifa de una zona y calcula superficie × precio por m².',
    cohesion:'La comprobación de la superficie, la gestión de una zona desconocida y el cálculo colaboran para resolver la tasación.',
    coupling:'El servicio necesita que su fuente de tarifas ofrezca precio_por_m2(zona). Ese contrato permite conectar una implementación de memoria o una que consulte SQL.',
    code:'tarifa = self.tarifas.precio_por_m2(zona)\nreturn round(superficie_m2 * tarifa, 2)'
  },
  {
    title:'Acceso a tarifas',file:'repositories/tarifas.py',action:'Consultar el dato',
    responsibility:'El repositorio localiza y entrega la tarifa de la zona solicitada.',
    cohesion:'Buscar la tarifa y representar el resultado como un número o como None son tareas relacionadas con la misma fuente de información.',
    coupling:'Esta implementación conoce las claves del diccionario. Una implementación SQL conocería tablas y consultas, y conservaría la operación precio_por_m2(zona) que utiliza el servicio.',
    code:'tarifas = {"Centro": 3000.0, "Norte": 2500.0}\nreturn tarifas.get(zona)'
  }
]
function Boundaries() {
  const [selected,setSelected] = useState(0)
  const piece = responsibilities[selected]
  return <figure className="extra-visual boundaries"><figcaption>Una tasación, tres responsabilidades</figcaption>
    <p className="visual-hint">El router pide una tasación al servicio. El servicio consulta una tarifa al repositorio. Selecciona una pieza para ver cómo se aplican los tres conceptos.</p>
    <div className="responsibility-chain" role="group" aria-label="Piezas de la tasación">
      {responsibilities.map((item,i)=><React.Fragment key={item.title}>
        {i>0&&<span className="responsibility-connector" aria-hidden="true">→</span>}
        <button type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}><strong>{item.title}</strong><span>{item.action}</span></button>
      </React.Fragment>)}
    </div>
    <div className="responsibility-detail" aria-live="polite">
      <div className="responsibility-file"><span>Archivo</span><code>{piece.file}</code></div>
      <dl>
        <div><dt>Responsabilidad</dt><dd>{piece.responsibility}</dd></div>
        <div><dt>Cohesión</dt><dd>{piece.cohesion}</dd></div>
        <div><dt>Acoplamiento</dt><dd>{piece.coupling}</dd></div>
      </dl>
      <pre className="responsibility-code"><code>{piece.code}</code></pre>
    </div>
  </figure>
}

const refactorSteps = [
  {title:'1 · Reconocer el comportamiento',description:'El código acumula superficies de las viviendas publicadas y devuelve su promedio. Los nombres a, b y x obligan a reconstruir la intención.',code:`def media_publicadas(a):
    b = 0
    n = 0
    for x in a:
        if x["publicada"]:
            b += x["m2"]
            n += 1
    return b / n if n else None`},
  {title:'2 · Nombrar y separar operaciones',description:'La selección de superficies y la agregación tienen nombres propios. El caso vacío mantiene el resultado None.',code:`def media_publicadas(viviendas):
    superficies = [
        casa["m2"] for casa in viviendas
        if casa["publicada"]
    ]
    if not superficies:
        return None
    return sum(superficies) / len(superficies)`},
  {title:'3 · Hacer comprobable el contrato',description:'Conservamos la función y añadimos comprobaciones del promedio y de la ausencia de observaciones. Las dos decisiones se pueden verificar por separado.',code:`def media_publicadas(viviendas):
    superficies = [
        casa["m2"] for casa in viviendas
        if casa["publicada"]
    ]
    if not superficies:
        return None
    return sum(superficies) / len(superficies)

assert media_publicadas([]) is None
assert media_publicadas([
    {"m2": 60, "publicada": True},
    {"m2": 80, "publicada": True},
    {"m2": 200, "publicada": False},
]) == 70`}
]
function Refactor() {
  const [selected,setSelected] = useState(0)
  const step = refactorSteps[selected]
  const sample = example('Probar el mismo comportamiento', step.code+`

viviendas = «valor»
print(media_publicadas(viviendas))`,'Datos',[
    ['Dos viviendas publicadas','[{"m2": 60, "publicada": True}, {"m2": 80, "publicada": True}]', 'Las dos viviendas cuentan. Al repartir 60 + 80 m² entre dos, las tres versiones devuelven 70 m².'],
    ['Lista vacía','[]', 'Faltan superficies para calcular una media. La función devuelve None antes de intentar dividir entre cero.'],
    ['Solo una publicada','[{"m2": 60, "publicada": True}, {"m2": 80, "publicada": False}]', 'El filtro deja fuera la vivienda de 80 m². El promedio de la única vivienda publicada es su propia superficie, 60 m².']
  ])
  return <figure className="extra-visual refactor"><figcaption>Refactorizar una función de análisis</figcaption>
    <div className="visual-options" role="group" aria-label="Versión de la refactorización">{refactorSteps.map((item,i)=><button key={item.title} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.title}</button>)}</div>
    <p className="refactor-description" aria-live="polite">{step.description}</p>
    <div className="behavior-contract"><span>Entrada</span><strong>Viviendas con m² y estado de publicación</strong><span>Salida</span><strong>Media de las publicadas · None si faltan observaciones</strong></div>
    <React.Suspense fallback={<pre>{sample.code}</pre>}><CodeCell key={selected} name={'refactor-'+selected} {...sample}/></React.Suspense>
  </figure>
}
export default function ExtraVisual({type}) {
  const components = {request:RequestJourney,files:ApiFiles,boundaries:Boundaries,refactor:Refactor}
  const Visual = components[type]
  return <Visual/>
}
