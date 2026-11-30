import {loadPyodide} from './python-runtime/pyodide.mjs'

self.onmessage = async ({data: code}) => {
  const lines = []
  let truncated = false
  let size = 0
  function capture(line) {
    if (size >= 24000) { truncated = true; return }
    const remaining = 24000 - size
    lines.push(line.slice(0, remaining))
    truncated ||= line.length > remaining
    size += line.length + 1
  }
  try {
    const runtime = await loadPyodide({indexURL:new URL('./python-runtime/', import.meta.url).href})
    await runtime.loadPackagesFromImports(code)
    runtime.setStdout({batched:capture})
    runtime.setStderr({batched:capture})
    self.postMessage({state:'running'})
    await runtime.runPythonAsync(code, {filename:'ejemplo.py'})
    if (truncated) lines.push('… salida abreviada …')
    self.postMessage({state:'done', output:lines.join('\n') || 'Finalizado sin salida. Usa print() para mostrar un valor.'})
  } catch (error) {
    const message = error.message || String(error)
    const start = message.indexOf('  File "ejemplo.py"')
    const detail = start < 0 ? message : message.slice(start)
    self.postMessage({state:'error', output:[...lines,detail].join('\n')})
  }
}
