import {example} from './example.js'

const heading = (id,title) => ({kind:'heading',id,title})
const notes = (name,...entries) => ({kind:'library',name,entries})
const steps = (...items) => ({kind:'steps',items})
const visual = (type,title,search) => ({kind:'visual',type,title,search})
const cell = (id,details) => ({kind:'code',id,...details})
const sources = (...links) => ({kind:'sources',links})

export const apiFiles = [
  {path:'app/main.py',
    purpose:'Es el punto de entrada que carga el servidor. Crea el objeto que representa la API y reúne sus rutas para que empiece a aceptar peticiones.',
    responsibility:'Montar la aplicación y registrar sus endpoints, prefijos y configuración de arranque.',
    collaboration:'Importa el router de tasaciones. Uvicorn obtiene el objeto app mediante app.main:app y le entrega las peticiones HTTP.',
    reading:[
      ['app = FastAPI(...)','Crea la aplicación ASGI que ejecutará el servidor. El título identifica la API en su documentación.'],
      ['app.include_router(...)','Incorpora las operaciones del router y añade /api/v1 a sus rutas.']
    ],
    example:'El prefijo /api/v1 y la ruta /tasaciones forman el endpoint POST /api/v1/tasaciones.',
    code:`from fastapi import FastAPI
from app.api.v1.tasaciones import router

app = FastAPI(title="Tasaciones")
app.include_router(router, prefix="/api/v1")`},
  {path:'app/schemas.py',
    purpose:'Describe los datos que cruzan la frontera de la API. Permite consultar qué campos debe enviar un cliente y qué forma tendrá la respuesta.',
    responsibility:'Definir los contratos de entrada y salida, con los tipos y las restricciones de sus campos.',
    collaboration:'El endpoint utiliza TasacionEntrada para recibir datos validados y TasacionSalida para construir su respuesta. FastAPI usa estos modelos para validar y documentar el contrato.',
    reading:[
      ['TasacionEntrada','Exige superficie_m2 y zona. El modo estricto comprueba sus tipos y extra="forbid" rechaza campos adicionales.'],
      ['Field(gt=0, le=1000, allow_inf_nan=False)','Admite superficies finitas mayores que cero y de hasta 1000 m².'],
      ['TasacionSalida','Define precio_estimado y fija moneda al valor EUR mediante Literal.']
    ],
    example:'Una superficie de 60 m² y la zona Centro cumplen el contrato. Una superficie cero provoca una respuesta de validación HTTP 422 antes de ejecutar el endpoint.',
    code:`from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class TasacionEntrada(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    superficie_m2: float = Field(gt=0, le=1000, allow_inf_nan=False)
    zona: str = Field(min_length=1, max_length=80)

class TasacionSalida(BaseModel):
    precio_estimado: float
    moneda: Literal["EUR"] = "EUR"`},
  {path:'app/repositories/tarifas.py',
    purpose:'Reúne el acceso a la fuente de tarifas. Esta implementación consulta un diccionario que relaciona cada zona con un precio por metro cuadrado.',
    responsibility:'Buscar la tarifa solicitada y devolver un número o None cuando la zona carece de una entrada.',
    collaboration:'ServicioTasacion utiliza su operación precio_por_m2(zona). Una implementación que consultase SQL podría ofrecer esa misma operación.',
    reading:[
      ['TarifasMemoria','Representa una fuente de datos sencilla, con las tarifas incluidas en el código del ejemplo.'],
      ['precio_por_m2(zona)','Consulta una zona. Su anotación float | None expresa los dos resultados posibles.'],
      ['tarifas.get(zona)','Obtiene el valor del diccionario y devuelve None si falta la clave.']
    ],
    example:'Centro devuelve 3000.0, Norte devuelve 2500.0 y Este devuelve None. El servicio decide cómo tratar esa ausencia.',
    code:`class TarifasMemoria:
    def precio_por_m2(self, zona: str) -> float | None:
        tarifas = {"Centro": 3000.0, "Norte": 2500.0}
        return tarifas.get(zona)`},
  {path:'app/services/tasacion.py',
    purpose:'Contiene el caso de uso de tasar una vivienda. Expresa la regla que combina una superficie con la tarifa de su zona.',
    responsibility:'Comprobar el rango de superficie, solicitar una tarifa, gestionar su ausencia y calcular el importe.',
    collaboration:'Recibe una fuente que cumple el protocolo Tarifas. El router llama a estimar() y traduce ZonaDesconocida al error HTTP acordado.',
    reading:[
      ['Tarifas(Protocol)','Describe la operación precio_por_m2 que necesita el servicio para obtener datos.'],
      ['__init__(self, tarifas)','Recibe y guarda la dependencia que se utilizará en cada tasación.'],
      ['estimar(superficie_m2, zona)','Valida la superficie, consulta la tarifa y devuelve el producto redondeado a dos decimales.'],
      ['ZonaDesconocida','Identifica una ausencia de tarifa para que el consumidor pueda tratar esa situación.']
    ],
    example:'Para 60 m² en Centro obtiene 3000 €/m² y devuelve 180000.0. Para Este eleva ZonaDesconocida.',
    code:`from typing import Protocol

class Tarifas(Protocol):
    def precio_por_m2(self, zona: str) -> float | None: ...

class ZonaDesconocida(ValueError):
    pass

class ServicioTasacion:
    def __init__(self, tarifas: Tarifas):
        self.tarifas = tarifas

    def estimar(self, superficie_m2: float, zona: str) -> float:
        if not 0 < superficie_m2 <= 1000:
            raise ValueError("Superficie fuera de rango")
        tarifa = self.tarifas.precio_por_m2(zona)
        if tarifa is None:
            raise ZonaDesconocida(zona)
        return round(superficie_m2 * tarifa, 2)`},
  {path:'app/dependencies.py',
    purpose:'Construye las piezas que necesita la operación y las conecta. Aquí se elige qué fuente de tarifas recibirá el servicio.',
    responsibility:'Proporcionar un ServicioTasacion preparado con su repositorio concreto.',
    collaboration:'El endpoint declara Depends(get_servicio). FastAPI llama a esta función y le entrega al endpoint el objeto resultante.',
    reading:[
      ['TarifasMemoria()','Crea la implementación que consulta las tarifas de demostración.'],
      ['ServicioTasacion(TarifasMemoria())','Inyecta esa fuente de datos en el servicio.'],
      ['get_servicio()','Actúa como proveedor de la dependencia. Puede sustituirse en las pruebas mediante dependency_overrides.']
    ],
    example:'En esta aplicación, cada resolución de get_servicio() construye un servicio conectado a las tarifas de memoria. Una prueba puede proporcionar otro servicio con tarifas controladas.',
    code:`from app.repositories.tarifas import TarifasMemoria
from app.services.tasacion import ServicioTasacion

def get_servicio() -> ServicioTasacion:
    return ServicioTasacion(TarifasMemoria())`},
  {path:'app/api/v1/tasaciones.py',
    purpose:'Publica la operación de tasación para los clientes HTTP. Recibe datos validados, solicita el cálculo y prepara la respuesta pública.',
    responsibility:'Definir la ruta POST, declarar sus contratos y dependencias y traducir los resultados o errores del caso de uso a HTTP.',
    collaboration:'main.py registra su router. Este archivo utiliza los contratos de schemas.py, el proveedor get_servicio y el servicio de tasación.',
    reading:[
      ['APIRouter(prefix="/tasaciones")','Agrupa las rutas de esta funcionalidad bajo un prefijo común.'],
      ['@router.post("", response_model=TasacionSalida)','Registra una operación POST y declara el contrato de su respuesta.'],
      ['Depends(get_servicio)','Solicita al framework el servicio que necesita la operación.'],
      ['except ZonaDesconocida','Convierte la ausencia de tarifa en HTTPException con código 422 y un mensaje para el cliente.']
    ],
    example:'Una petición válida devuelve el importe y EUR. Una zona sin tarifa devuelve HTTP 422 con el mensaje Zona sin tarifa.',
    code:`from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException
from app.dependencies import get_servicio
from app.schemas import TasacionEntrada, TasacionSalida
from app.services.tasacion import ServicioTasacion, ZonaDesconocida

router = APIRouter(prefix="/tasaciones", tags=["Tasaciones"])

@router.post("", response_model=TasacionSalida)
def tasar(
    entrada: TasacionEntrada,
    servicio: Annotated[ServicioTasacion, Depends(get_servicio)],
):
    try:
        precio = servicio.estimar(entrada.superficie_m2, entrada.zona)
    except ZonaDesconocida as error:
        raise HTTPException(422, detail="Zona sin tarifa") from error
    return TasacionSalida(precio_estimado=precio)`},
  {path:'tests/test_api.py',
    purpose:'Comprueba desde la entrada HTTP que las piezas de la API colaboran y mantienen los resultados esperados.',
    responsibility:'Verificar los códigos y cuerpos de respuesta de una tasación válida y el rechazo de una superficie inválida.',
    collaboration:'Importa app desde main.py y utiliza TestClient para recorrer las rutas, la validación, el servicio y el repositorio de memoria.',
    reading:[
      ['with TestClient(app) as client','Crea un cliente de pruebas para llamar a la aplicación y gestionar su ciclo de vida.'],
      ['client.post(..., json=...)','Envía a la aplicación una petición con el cuerpo JSON del caso que se quiere comprobar.'],
      ['assert respuesta.status_code == 200','Comprueba el estado HTTP. La prueba también verifica el contenido completo del resultado.'],
      ['test_superficie_invalida()','Envía una superficie cero y comprueba que la validación devuelve HTTP 422.']
    ],
    example:'Las pruebas esperan 180000.0 EUR para 60 m² en Centro y un código 422 para cero m². Ejecútalas con python -m pytest desde la raíz del proyecto.',
    code:`from fastapi.testclient import TestClient
from app.main import app

def test_tasacion():
    with TestClient(app) as client:
        respuesta = client.post(
            "/api/v1/tasaciones",
            json={"superficie_m2": 60, "zona": "Centro"},
        )
    assert respuesta.status_code == 200
    assert respuesta.json() == {
        "precio_estimado": 180000.0,
        "moneda": "EUR",
    }

def test_superficie_invalida():
    with TestClient(app) as client:
        respuesta = client.post(
            "/api/v1/tasaciones",
            json={"superficie_m2": 0, "zona": "Centro"},
        )
    assert respuesta.status_code == 422`}
]

export const extraChapter = {
  id:'extra', number:'', short:'Extra', title:'Del notebook a una API',
  description:'Sigue una tasación desde que alguien envía los metros cuadrados hasta que recibe un precio. Por el camino verás dónde validar los datos, cómo probar el cálculo y qué guardar para repetirlo.',
  sections:[
    {id:'fastapi',title:'Arquitectura de una API con FastAPI',theory:[
      "En el capítulo de regresión has pedido un precio desde Python. Imagina ahora que quien lo pide es una web. La persona escribe «60 m², Centro», pulsa un botón y espera un importe. Una **API** permite que la web haga esa pregunta a otro programa mediante un acuerdo conocido por ambos, el **contrato**. En este apéndice usamos tarifas fijas para poder seguir hasta el último euro de la respuesta.",
      "En nuestro contrato, la web envía los datos de la vivienda por HTTP y el servidor devuelve el precio en euros. **FastAPI** conecta esa petición con una función de Python. La arquitectura aparece al repartir el trabajo. Una pieza recibe el mensaje, otra calcula la tasación y otra conoce las tarifas.",
      heading('api-recorrido','Qué ocurre entre la petición y la respuesta'),
      "El cliente envía `POST /api/v1/tasaciones`. `POST` es el método y `/api/v1/tasaciones` es la ruta. Juntos identifican la operación o **endpoint**. Los campos viajan en el cuerpo como JSON, un formato de texto con nombres y valores. En la vuelta, el código HTTP cuenta cómo fue la operación y el cuerpo lleva el resultado o el detalle del error.",
      'El siguiente diagrama muestra la llamada desde el navegador y su respuesta de vuelta. Elige un caso, envía la petición y sigue las conexiones entre las capas. Puedes pausar o avanzar paso a paso para inspeccionar los datos. La tasación usa **tarifas fijas de demostración** para que puedas seguir el cálculo.',
      visual('request','Recorrido de una petición de tasación','cliente HTTP validación Pydantic router servicio repositorio respuesta JSON 200 422'),
      notes('Las responsabilidades',
        ['Cliente','Construye la petición y utiliza la respuesta. Debe conocer el contrato público.'],
        ['Router / endpoint','Recibe el contrato validado, llama al caso de uso y traduce sus resultados o errores a HTTP.'],
        ['Servicio','Coordina la operación y aplica reglas, como obtener una tarifa y calcular un importe.'],
        ['Repositorio','Encapsula cómo se obtiene o guarda información. Puede consultar SQL, un archivo o una fuente remota.'],
        ['Contratos Pydantic','Definen forma y restricciones de los datos que cruzan el límite de la API.']),

      heading('api-contratos','Contratos, validación y errores'),
      'Un **contrato de entrada** expresa qué datos acepta una operación. Sus tipos y restricciones ayudan a detectar peticiones incompletas o incoherentes. Un **contrato de salida** define qué campos entrega la aplicación a sus consumidores y permite validar y filtrar la respuesta.',
      'En nuestro ejemplo, la superficie debe ser un número finito mayor que cero y de hasta 1000 m². La zona es texto con una longitud acotada. Activamos el modo estricto y rechazamos campos adicionales. Esta decisión hace explícito qué formato debe enviar el cliente.',
      "Prueba dos peticiones en el diagrama. Con cero metros cuadrados, la comprobación de la superficie falla ^^antes de calcular nada^^. Con 60 m² en una zona desconocida, la ficha tiene la forma correcta y ^^el problema solo se descubre al buscar su tarifa^^. La primera comprobación es **estructural**. La segunda depende de una **regla de negocio**. El servicio vuelve a comprobar la superficie para poder utilizar el cálculo también desde un script.",
      {kind:'check', question:'La zona Este está bien escrita y tiene una superficie válida. ¿Qué pieza descubre el problema?', answer:'El contrato acepta la ficha. Cuando el servicio pide la tarifa, el repositorio devuelve None porque Este no tiene una entrada. El servicio señala la zona desconocida y el endpoint la traduce al código 422 acordado para esta API.'},
      notes('Respuestas HTTP',
        ['200','La operación se completó y devuelve la tasación.'],
        ['422','Los datos incumplen el contrato o la zona carece de tarifa según la política del ejemplo. El cliente puede corregir su petición.'],
        ['404','La ruta o el recurso solicitado carece de representación disponible.'],
        ['500','Un fallo inesperado impidió completar la operación. Se registra internamente con contexto para investigarlo.']),
      'En FastAPI, `HTTPException` permite devolver un error esperado desde la capa HTTP. Una excepción específica del servicio conserva el significado del problema hasta que el endpoint decide su respuesta. Capturar cualquier excepción y devolver un éxito escondería fallos que el cliente necesita conocer.',

      heading('api-proyecto','Del diagrama a los archivos'),
      'Un **módulo** es un archivo Python. Un paquete agrupa módulos relacionados. Los nombres de carpetas documentan las responsabilidades y las importaciones muestran sus dependencias. En proyectos pequeños basta con pocas piezas. El explorador reúne un ejemplo completo de la operación anterior.',
      visual('files','Explorador del ejemplo FastAPI',apiFiles.map(f=>[f.path,f.purpose,f.responsibility,f.collaboration,...f.reading.flat(),f.example,f.code].join(' ')).join(' ')),
      'Para reproducirlo en tu equipo, crea esos archivos respetando las rutas y añade archivos `__init__.py` vacíos en `app/`, `app/api/`, `app/api/v1/`, `app/services/` y `app/repositories/`. En un entorno virtual instala `python -m pip install fastapi uvicorn httpx pytest`. Desde la raíz, ejecuta `python -m uvicorn app.main:app --reload` y abre `http://127.0.0.1:8000/docs`. Las pruebas se ejecutan con `python -m pytest`.',
      'El ejemplo requiere **Python 3.10 o posterior** y **Pydantic 2**. La operación calcula `superficie × tarifa`. Un sistema de ML puede sustituir esa regla por un pipeline entrenado manteniendo el mismo contrato cuando su significado siga siendo compatible.',

      heading('api-dependencias','Inyección de dependencias y recursos'),
      "Piensa en alguien que hace tasaciones con una lista de tarifas sobre la mesa. Podrías darle la lista del portal o una hoja con dos precios inventados para una prueba. La operación que hace con ella es la misma. En código, la fuente de tarifas es una **dependencia**. Entregársela al crear el servicio se llama **inyección de dependencias**.",
      '`Depends(get_servicio)` declara esa necesidad al framework. FastAPI resuelve la función proveedora y entrega el resultado al endpoint. En el ejemplo, `get_servicio` conecta el repositorio de memoria con el servicio. El `Protocol` del servicio describe la operación esperada de la fuente de datos.',
      'Si incorporas SQLAlchemy, una sesión de base de datos suele tener un alcance asociado a la petición. Una dependencia con `yield` puede abrirla y cerrarla de forma controlada. La operación debe definir su **transacción** para confirmar cambios coherentes o revertirlos si falla. El alcance de una sesión y el de una transacción son decisiones relacionadas.',
      'Los recursos costosos compartidos, como un pipeline de inferencia, pueden cargarse durante `lifespan` y liberarse al apagar la aplicación. Cada proceso de servidor mantiene sus propios recursos en memoria. Hay que tenerlo en cuenta al aumentar el número de workers.',

      heading('api-pruebas','Probar el contrato y el comportamiento'),
      'Una **prueba unitaria** verifica una regla pequeña con entradas controladas. Una **prueba de integración** comprueba que varias piezas colaboran. Una prueba HTTP con `TestClient` recorre validación, enrutamiento y respuesta sin necesitar un servidor escuchando en un puerto.',
      steps(
        '**Regla.** Comprueba que 60 m² a 3000 €/m² producen 180000 € y que una zona desconocida tiene el comportamiento previsto.',
        '**Contrato.** Envía datos válidos y verifica código y cuerpo. Envía una superficie cero y comprueba el rechazo.',
        '**Infraestructura.** Al añadir SQL, verifica consultas, transacciones y cierre de recursos contra una base de pruebas.',
        '**Sustitución.** Usa `app.dependency_overrides` para conectar una dependencia controlada. Limpia las sustituciones al terminar cada prueba.'
      ),
      'Una prueba que solo observa un código 200 puede pasar aunque el importe sea erróneo. Comprueba también el contenido y las decisiones que importan al usuario.',

      heading('api-produccion','Qué cambia al llevarlo a producción'),
      "Imagina que un cliente te avisa de que ayer la misma vivienda recibía otra tasación. Para investigar necesitas saber qué versión contestó, con qué configuración y cuánto tardó. La **configuración** reúne valores que cambian entre entornos, como la URL de la base de datos. El registro de eventos o **logging** puede guardar la versión y un identificador de petición que te permitan reconstruir lo ocurrido sin volcar datos personales o credenciales.",
      'Para una API de ML, guarda juntos el preprocesamiento, el estimador y la versión del artefacto. La misma definición de características debe aplicarse durante entrenamiento e inferencia. Registra qué versión produjo cada predicción para poder investigar cambios de comportamiento.',
      'La **escalabilidad** consiste en mantener el servicio útil al aumentar la demanda. La organización del código ayuda a cambiarlo. La capacidad real depende también del coste del cálculo, la base de datos, la memoria y la concurrencia. Mide primero el cuello de botella. Una tarea larga puede necesitar una cola y un worker, con un identificador para consultar su estado.',
      '`async def` permite cooperar durante esperas de operaciones asíncronas. Una función de inferencia costosa sigue consumiendo CPU. Revisa cómo se ejecuta para evitar bloquear el servidor. Un cambio incompatible en el contrato exige planificar la migración de sus consumidores, por ejemplo mediante una nueva versión de la API.',
      sources(
        ['FastAPI · aplicaciones con varios archivos','https://fastapi.tiangolo.com/tutorial/bigger-applications/'],
        ['FastAPI · contratos de respuesta y errores','https://fastapi.tiangolo.com/tutorial/response-model/'],
        ['FastAPI · dependencias','https://fastapi.tiangolo.com/tutorial/dependencies/'],
        ['FastAPI · recursos con yield','https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/'],
        ['FastAPI · lifespan','https://fastapi.tiangolo.com/advanced/events/'],
        ['FastAPI · pruebas con TestClient','https://fastapi.tiangolo.com/tutorial/testing/'],
        ['Pydantic · campos y restricciones','https://docs.pydantic.dev/latest/concepts/fields/']
      )
    ]},
    {id:'arquitectura',title:'Arquitectura de software y código limpio',theory:[
      "Mañana cambia la tarifa del centro. Pasado mañana, la web quiere recibir también la moneda. ¿Tendrías que tocar el mismo archivo en los dos casos? La **arquitectura de software** se ve en decisiones pequeñas como dónde vive cada regla y quién necesita conocerla.",
      "Cuando vuelvas a este proyecto dentro de seis meses, agradecerás poder leer `precio_eur / superficie_m2` sin buscar qué unidades usaste. Escribir **código limpio** consiste en dejar esa intención a la vista, desde los nombres hasta la forma de comunicar una entrada inválida.",

      heading('software-limites','Responsabilidades, cohesión y acoplamiento'),
      'La **responsabilidad** de una pieza describe el trabajo del que se ocupa. Una función de normalización transforma valores. Un lector de CSV conoce el formato de un archivo. Un endpoint conoce HTTP. Cada responsabilidad tiene motivos distintos para cambiar.',
      'La **cohesión** expresa cuánto se relacionan las tareas de una misma pieza. Una función que calcula precio por metro cuadrado tiene un propósito reconocible. Si además abre archivos, escribe logs y envía emails, reúne decisiones que evolucionan de forma independiente.',
      'El **acoplamiento** expresa cuánto necesita conocer una pieza sobre otra. Cuando una regla consulta directamente una ruta de disco global, cambiar el origen de datos puede obligar a tocar el cálculo. Recibir los datos como argumentos reduce ese conocimiento.',
      "Sigue las tres piezas en el dibujo. Si mañana las tarifas pasan de un diccionario a una base de datos, el repositorio tendrá trabajo. El servicio podrá seguir pidiendo el precio por metro cuadrado con la misma operación. Ese cambio concreto te permite juzgar cuánto conocen unas piezas de otras.",
      visual('boundaries','Una tasación, tres responsabilidades','responsabilidad cohesión acoplamiento HTTP dominio repositorio pipeline fronteras dependencias'),
      'La separación se concreta con funciones, módulos y contratos. Una arquitectura por capas agrupa transporte, aplicación y acceso a datos. La arquitectura **hexagonal** organiza las entradas y salidas mediante puertos y adaptadores. **Clean Architecture** enfatiza que las reglas centrales dependan de abstracciones estables. La elección depende de los cambios y límites que necesitas gestionar.',

      heading('software-funciones','Funciones con intención y datos explícitos'),
      "La división que calcula el precio por metro cuadrado cabe en una función. Dale los mismos 180 000 € y los mismos 60 m² y siempre te devolverá 3000 €/m². Si además no modifica nada fuera de la llamada, es una **función pura**. Puedes probarla con una sola fila, sin abrir el portal ni cargar un archivo.",
      'Un núcleo de transformaciones puras facilita comprobar reglas con pocos datos. Una capa exterior puede encargarse de leer archivos, llamar servicios y guardar resultados. En Data Science, esto permite reutilizar el cálculo desde un notebook, una API o un proceso por lotes.',
      notes('Decisiones al escribir una función',
        ['Nombres','Incluye la magnitud o unidad cuando evita ambigüedad. `superficie_m2` y `precio_eur` permiten leer el cálculo.'],
        ['Argumentos','Expresa lo que la operación necesita. Una variable global oculta una dependencia y dificulta preparar un caso de prueba.'],
        ['Resultado','Devuelve un valor cuyo significado se mantenga en todos los casos aceptados. Documenta cómo se representan las ausencias.'],
        ['Errores','Usa una excepción cuando la entrada impide cumplir el contrato. El código que llama decide cómo comunicarla.']),
      cell('calculo-puro',example('Una regla pequeña con un contrato explícito',`def precio_por_m2(precio_eur, superficie_m2):
    if superficie_m2 <= 0:
        raise ValueError("La superficie debe ser positiva")
    return round(precio_eur / superficie_m2, 2)

print(precio_por_m2(180000, «valor»))`,'Superficie en m²',[
      ['60', 'Los 180 000 € se reparten entre 60 m². Cada metro cuadrado sale a 3000 €.'],
      ['90', 'Para el mismo precio total hay más superficie. Dividir 180 000 entre 90 deja 2000 €/m².'],
      ['0', 'Con cero metros cuadrados carece de sentido calcular un precio por metro cuadrado. La condición detiene la función con el mensaje «La superficie debe ser positiva» ^^antes de llegar a la división^^.']
    ])),
      'Aquí el dominio de entrada son importes y superficies numéricos finitos. Se valida la restricción geométrica que necesita la división. Las **anotaciones de tipo** pueden ayudar a lectores y herramientas, pero una anotación por sí sola permite que Python reciba valores de otro tipo al ejecutar.',

      heading('software-refactor','Refactorizar conservando el comportamiento'),
      "Puedes mejorar una receta sin cambiar lo que sale del horno. En código, **refactorizar** significa cambiar la estructura interna y ^^mantener el comportamiento acordado^^. Aquí la pregunta de control es muy concreta. Con las mismas viviendas, ¿seguimos devolviendo el mismo promedio, incluso cuando ninguna está publicada?",
      'El siguiente ejemplo calcula el promedio de superficie de las viviendas publicadas. La primera versión usa nombres difíciles de interpretar. La segunda expresa la selección y el resumen. La tercera entrega un contrato explícito para la ausencia de observaciones. Puedes recorrer las versiones y ver qué cambia.',
      visual('refactor','De un bucle difícil de leer a una operación con intención','refactorizar nombres selección agregación promedio lista vacía función pura'),
      'Una lista vacía queda representada por `None` en las tres versiones. Mantener esa decisión evita que una mejora estética cambie un resultado desconocido por un cero. Si necesitas cambiarla, trátala como una modificación del contrato y revisa quién consume el valor.',

      heading('software-principios','Principios que ayudan a decidir'),
      notes('Principios de diseño',
        ['Responsabilidad única','Agrupa decisiones que cambian por el mismo motivo. La granularidad útil depende de la operación y sus consumidores.'],
        ['DRY','Conserva una fuente de verdad para una misma regla de negocio. Dos fragmentos parecidos pueden responder a reglas distintas.'],
        ['KISS','Elige la solución que permita entender y verificar el comportamiento con las piezas necesarias.'],
        ['YAGNI','Introduce una extensión cuando exista una necesidad concreta de usarla.'],
        ['Inversión de dependencias','Haz que una regla use el contrato de una capacidad, como obtener tarifas, y conecta la implementación en el borde de la aplicación.']),
      'SOLID reúne responsabilidad única, abierto/cerrado, sustitución de Liskov, segregación de interfaces e inversión de dependencias. Se aplica al comportamiento de los objetos y sus contratos. En Python, una función o un `Protocol` pequeño puede expresar una colaboración sin una jerarquía de clases.',
      'Un **test double** es una implementación controlada que sustituye a otra en una prueba. Si un servicio recibe la dependencia que utiliza, puedes probar sus reglas con datos conocidos y sin acceder a infraestructura externa.',
      cell('dependencia-explicita',example('Sustituir la fuente de datos en una prueba',`def estimar(superficie_m2, obtener_tarifa):
    return superficie_m2 * obtener_tarifa()

def tarifa_de_prueba():
    return «valor»

print(estimar(60, tarifa_de_prueba))`,'Tarifa de prueba',[
      ['2500', 'La fuente de prueba devuelve 2500 €/m² cada vez que se la llama. Para 60 m² la multiplicación da 150 000 €.'],
      ['3000', 'El servicio recibe 3000 €/m² de la función inyectada. Al aplicar la misma regla a 60 m² obtiene 180 000 €.']
    ])),
      'La función recibe una capacidad, `obtener_tarifa`. En la aplicación, esa capacidad podría consultar un repositorio. En la prueba devuelve una constante. La regla de multiplicación conserva el mismo punto de entrada.',

      heading('software-pipeline','Aplicarlo a un proyecto de datos'),
      "Una vivienda llega a la API con superficie y zona. Si entrenaste el modelo convirtiendo las zonas en columnas indicadoras, esa vivienda debe pasar por ^^la misma conversión antes de recibir un precio^^. Un **pipeline** encadena los pasos y conserva las transformaciones que ya aprendiste. Así puedes probar el recorrido con una ficha conocida y comprobar el precio final.",
      'Ajusta imputadores, escaladores y selectores ^^con los datos de entrenamiento^^. Después aplica sus transformaciones a validación y test. Calcular esos parámetros usando todo el dataset introduciría **fuga de información** y sesgaría la evaluación.',
      'Un notebook permite explorar hipótesis. Cuando una transformación se repite o se convierte en parte del producto, puede trasladarse a una función o módulo con argumentos y resultado explícitos. Conserva el notebook como consumidor de esas funciones.',
      steps(
        '**Define el contrato.** Columnas esperadas, unidades, tipos y política para ausencias o filas inválidas.',
        '**Aísla los efectos.** Centraliza lectura, escritura, llamadas externas y configuración para poder controlarlas.',
        '**Conserva trazabilidad.** Registra versión de datos, semilla cuando proceda, configuración y versión del artefacto.',
        '**Comprueba decisiones.** Incluye datos habituales, extremos válidos y entradas inválidas. Una semilla ayuda a reproducir y necesita acompañarse del contexto de ejecución.'
      ),

      heading('software-evolucion','Cuándo merece la pena añadir una capa'),
      'Una abstracción aporta valor cuando protege una decisión que ya tiene varios consumidores, concentra una regla repetida o permite controlar una dependencia difícil de probar. Su coste incluye nuevos nombres, recorridos entre archivos y contratos que mantener.',
      'En un script pequeño, empezar con funciones bien nombradas puede ser suficiente. Si una transformación pasa a usarse en notebook y API, extraerla a un módulo compartido le da una ubicación clara. Si el acceso a datos empieza a mezclar consultas con reglas, un repositorio puede establecer ese límite.',
      'Antes de dar por terminado un cambio, recorre la entrada habitual de la aplicación y comprueba el resultado que recibe su consumidor. Leer una función aislada ayuda a razonar sobre ella. Verificar el recorrido completo detecta problemas de conexión, configuración y datos reales.',
      sources(
        ['Python · funciones y anotaciones','https://docs.python.org/3/tutorial/controlflow.html#defining-functions'],
        ['Python · protocolos de tipado','https://docs.python.org/3/library/typing.html#typing.Protocol'],
        ['scikit-learn · errores habituales y fuga de información','https://scikit-learn.org/stable/common_pitfalls.html'],
        ['Martin Fowler · capas de presentación, dominio y datos','https://martinfowler.com/bliki/PresentationDomainDataLayering.html'],
        ['Martin Fowler · refactorización','https://refactoring.com/']
      )
    ]}
  ]
}
