# Práctica final · SOC Multi-Agent

Integración final del curso: tres especialistas procesan una alerta de seguridad,
consultan evidencias, proponen mitigaciones y preparan una notificación. FastAPI acepta
el trabajo; un dashboard Streamlit muestra su estado y los resultados guardados en SQLite.

## Flujo

```mermaid
flowchart LR
    A[Webhook: alerta validada] --> B[Consulta de cada IOC]
    B --> C[Analista de alertas]
    C -->|Verdadero positivo o no concluyente| D[Analista de amenazas]
    C -->|Falso positivo| E[Especialista de notificación]
    D --> E
    E --> F[Vista previa o envío configurado]
    F --> G[SQLite y dashboard]
```

El supervisor usa `StateGraph` con aristas explícitas: cada especialista se ejecuta
una vez por trabajo y la evaluación de amenazas solo se omite para falsos positivos.
Los especialistas usan `create_agent` con salidas Pydantic validadas. Así se conserva
el flujo de la práctica sin depender de que un prompt cumpla por sí solo el orden.
El ejemplo del tema 06 conserva el supervisor de delegación libre con `create_supervisor`.

## Demo completa sin claves

Desde la raíz del curso:

```powershell
uv sync --frozen --extra apps --extra dev
uv run python -m apps.soc_multiagent
```

La salida muestra una alerta ficticia procesada por los tres especialistas. El modelo
está guionizado y las evidencias son fixtures, no inteligencia actual ni detecciones reales.
La notificación queda en `preview` y no se envía ningún correo.

Para probar la aplicación, abre dos terminales en la raíz del curso:

```powershell
uv run python -m apps.soc_multiagent.webhook_server
```

```powershell
uv run python -m streamlit run apps/soc_multiagent/dashboard.py --server.address 127.0.0.1
```

El servidor escucha en `127.0.0.1:8000`; el dashboard suele abrir en el puerto 8501.
Si está ocupado, selecciona otro puerto con `--server.port`. `--port` cambia el puerto
de la API y `SOC_API_URL` indica al dashboard dónde está esa API.

1. Envía la alerta de ejemplo con el dominio `example.com` en modo demo.
2. Actualiza el monitor o activa la actualización cada cinco segundos.
3. Revisa clasificación, evidencias por IOC, medidas propuestas y vista previa del correo.
4. Descarga el reporte JSON y reinicia el servidor para comprobar la persistencia.

## API

| Ruta | Comportamiento |
| --- | --- |
| `POST /webhook/alert` | Valida la entrada y devuelve `202`, ID y URL de seguimiento |
| `GET /incidents` | Lista hasta 100 registros recientes; `limit` admite 1–200 |
| `GET /incidents/{id}` | Recupera un trabajo o devuelve `404` |
| `GET /health` | Modo y disponibilidad local del servidor |
| `GET /api-status` | Presencia de configuración, sin exponer claves ni afirmar conexión verificada |

Ejemplo PowerShell:

```powershell
$body = @{ source="course-demo"; alert_type="Malware Detection"; severity="High"; message="Prueba ficticia"; domain="example.com" } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:8000/webhook/alert -Method Post -ContentType application/json -Body $body
```

Admite IP origen/destino, URL HTTP(S), hashes MD5/SHA-1/SHA-256 y dominio. Exige al
menos un IOC y elimina duplicados. Los campos se validan antes de crear el trabajo.
El modo se decide en el servidor; una petición no puede habilitar APIs o correo reales.

## APIs reales (opcional)

Completa en el `.env` del curso:

```dotenv
OPENAI_API_KEY=replace-me
OPENAI_API_MODEL=gpt-4o-mini
TAVILY_API_KEY=replace-me
VIRUSTOTAL_API_KEY=replace-me
SOC_ENABLE_EMAIL=false
```

```powershell
uv run python -m apps.soc_multiagent.webhook_server --live
```

Este modo usa el modelo configurado, búsquedas Tavily y consultas de informes de
VirusTotal. Los IOC se transmiten al proveedor de inteligencia; no se visitan sus
URLs ni se ejecutan acciones sobre los equipos. Las IP no globales no se consultan.
Los informes ausentes o fallidos no se convierten en evidencia de benignidad: si
el analista propone falso positivo con evidencia incompleta, pasa a `inconclusive`.
Las clasificaciones y mitigaciones del LLM requieren revisión del analista.

## Gmail: de vista previa a envío

El envío está separado del agente que redacta el texto. No existe un destinatario
personal fijado en código. Sin envío habilitado, incluso `--live` devuelve una vista previa.

1. Instala el extra opcional `gmail`.
2. Habilita Gmail API y crea credenciales OAuth de escritorio.
3. Guarda las credenciales en `local_data/soc/google/credentials.json`.
4. Autoriza Gmail con el comando siguiente; no envía mensajes.

```powershell
uv sync --frozen --extra apps --extra dev --extra gmail
uv run python -m apps.soc_multiagent --authorize-gmail
```

Para habilitar el envío deliberadamente, configura un destinatario propio y reinicia
la API con `--live`:

```dotenv
SOC_ENABLE_EMAIL=true
SOC_EMAIL_RECIPIENT=soc@example.com
GOOGLE_APPLICATION_CREDENTIALS=local_data/soc/google/credentials.json
GMAIL_TOKEN=local_data/soc/google/token.json
```

Los mensajes usan texto UTF-8. Solo se marca `sent` si Gmail devuelve un identificador;
eso confirma aceptación por Gmail, no entrega o lectura. Un fallo de envío deja el
incidente en `partial` y no reintenta automáticamente para evitar duplicados.

## Archivos y alcance

- `models.py`: alertas, IOC, evidencias, clasificación y notificaciones.
- `tools.py`: adaptadores de Tavily, VirusTotal y Gmail, con auditoría de llamadas.
- `agents.py` y `supervisor.py`: especialistas y coordinación del grafo.
- `storage.py`: incidentes persistentes bajo `local_data/soc/`, excluido de Git.
- `webhook_server.py`: API y procesamiento en segundo plano.
- `dashboard.py`: filtros, estados reales, evidencias y descarga de reportes.

Es una práctica local, sin autenticación, cola durable ni despliegue distribuido.
Usa un único proceso de API. Al reiniciar, los trabajos que quedaron en `processing`
se marcan como interrumpidos; no se reejecutan ni se reenvían correos automáticamente.
La prioridad no se infiere de un cronómetro y no se presentan porcentajes de confianza ficticios.

## Verificación

```powershell
uv run ruff check .
uv run ruff format --check .
uv run python -m pytest -q
```

Las pruebas recorren los grafos, las ramas verdadero/falso/no concluyente, la persistencia,
el webhook y el dashboard. VirusTotal, Tavily y Gmail se comprueban con respuestas
simuladas: no se gastan llamadas de pago ni se envían correos. La disponibilidad real
de cada cuenta depende de sus claves, permisos y cuotas.

Referencias: [agentes](https://docs.langchain.com/oss/python/langchain/agents),
[Gmail y threading](https://developers.google.com/workspace/gmail/api/guides/threads),
[Tavily](https://docs.tavily.com/api-reference/endpoint/search) y
[VirusTotal](https://docs.virustotal.com/reference/ip-info).

[Volver al curso](../../README.md)
