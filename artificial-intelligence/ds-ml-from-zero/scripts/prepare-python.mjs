import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const source = fileURLToPath(new URL('../node_modules/pyodide/', import.meta.url))
const destination = fileURLToPath(new URL('../public/python-runtime/', import.meta.url))
const {version} = JSON.parse(await readFile(join(source, 'package.json'), 'utf8'))
const {packages} = JSON.parse(await readFile(join(source, 'pyodide-lock.json'), 'utf8'))
await mkdir(destination, {recursive:true})

const core = ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']
await Promise.all(core.map(name => copyFile(join(source,name), join(destination,name))))

// Serve the scientific packages from the same origin as the book, even for a first run.
const required = new Set()
function include(name) {
  if (required.has(name)) return
  required.add(name)
  packages[name].depends.forEach(include)
}
include('pandas')
include('scikit-learn')
const digest = buffer => createHash('sha256').update(buffer).digest('hex')
await Promise.all([...required].map(async name => {
  const {file_name, sha256} = packages[name]
  const target = join(destination, file_name)
  const cached = await readFile(target).catch(() => null)
  if (cached && digest(cached) === sha256) return
  const url = 'https://cdn.jsdelivr.net/pyodide/v'+version+'/full/'+file_name
  const response = await fetch(url, {signal:AbortSignal.timeout(120000)})
  if (!response.ok) throw new Error('No se pudo descargar '+name+' ('+response.status+')')
  const data = Buffer.from(await response.arrayBuffer())
  if (digest(data) !== sha256) throw new Error('Firma SHA-256 incorrecta para '+name)
  await writeFile(target, data)
}))
console.log('Intérprete de Python y paquetes de datos preparados.')
