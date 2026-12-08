# 06 · Agentes y sistemas multiagente

Dos ejemplos finales del curso: un agente con herramientas de correo y un supervisor
que delega entre especialistas. Utilizan `create_agent` sobre LangGraph y comparten la
configuración del curso. No hacen llamadas ni abren autenticación al importarlos.

## Instalar y ejecutar sin claves

Desde la raíz del curso:

```powershell
uv sync --frozen --extra apps --extra dev
uv run python -m examples.tema_06_agentes.agente_ia_langgraph
uv run python -m examples.tema_06_agentes.sistema_multiagente
```

El modo predeterminado es una demo guionizada: usa los grafos y herramientas reales
contra un buzón en memoria y modelos simulados. No representa una búsqueda o una
respuesta generada por un proveedor real; permite comprobar la integración sin claves.

## Agente de Gmail

[`agente_ia_langgraph.py`](agente_ia_langgraph.py) lee el último email de la bandeja
de entrada y prepara **un borrador**, sin enviar. La herramienta toma el ID real del
mensaje, vuelve a leer sus cabeceras y conserva destinatario, asunto, `threadId`,
`In-Reply-To` y `References`. Si faltan IDs o la bandeja está vacía, no inventa un hilo.

Para usar tu cuenta, habilita Gmail API y crea credenciales OAuth de aplicación de
escritorio en Google Cloud. Guárdalas en `local_data/google/credentials.json`.

```powershell
uv sync --frozen --extra apps --extra dev --extra gmail
uv run python -m examples.tema_06_agentes.agente_ia_langgraph --authorize
uv run python -m examples.tema_06_agentes.agente_ia_langgraph --live
```

`--authorize` abre el consentimiento local y guarda el token, sin procesar correos.
`--live` requiere también `OPENAI_API_KEY`; lee el correo real y puede crear un borrador
real. `--credentials` y `--token` permiten elegir otras rutas. El contenido del mensaje
se envía al modelo configurado para redactar la respuesta.

## Supervisor multiagente

[`sistema_multiagente.py`](sistema_multiagente.py) mantiene dos especialistas:
`investigador` con una búsqueda **simulada**, y `matematico` con una calculadora.
`langgraph-supervisor` coordina los handoffs y conserva los mensajes de herramientas.

```powershell
uv run python -m examples.tema_06_agentes.sistema_multiagente --live --question "Calcula (12+8)*3"
```

Con `--live` las decisiones las toma el LLM; la herramienta `buscar_web` sigue siendo
simulada y no sirve para consultar actualidad. La demo sin `--live` usa la pregunta y
la secuencia guionizadas que muestra el código. La calculadora acepta aritmética
acotada con AST, nunca `eval()`, llamadas, atributos ni acceso a archivos.

La dependencia `langgraph-supervisor` conserva internamente una llamada deprecada
de LangGraph 1.x; puede emitir ese aviso. Las versiones compatibles están bloqueadas.
La [práctica final SOC](../../apps/soc_multiagent/README.md) muestra una coordinación
con rutas explícitas y resultados estructurados para tres especialistas.

[Volver al curso](../../README.md)
