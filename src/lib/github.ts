import { ref } from 'vue'
import type { DatosMovimientos } from '../types'

/**
 * Guardado directo en el repo con la API de contenidos de GitHub.
 * La llave (token) vive solo en el navegador de este teléfono (localStorage),
 * nunca en el código ni en el repo.
 */
export const repo = {
  owner: 'xSaulo',
  nombre: 'AglaiaTrack',
  rama: 'main',
  archivo: 'src/data/movimientos.json',
}

const CLAVE_TOKEN = 'aglaia-github-token'

function leerToken(): string {
  try {
    return localStorage.getItem(CLAVE_TOKEN) ?? ''
  } catch {
    return ''
  }
}

export const token = ref(leerToken())

export function guardarToken(valor: string): boolean {
  try {
    localStorage.setItem(CLAVE_TOKEN, valor)
    token.value = valor
    return true
  } catch {
    token.value = valor
    return false
  }
}

export function olvidarToken() {
  try {
    localStorage.removeItem(CLAVE_TOKEN)
  } catch {
    /* nada */
  }
  token.value = ''
}

export class ErrorGitHub extends Error {}

const URL_ARCHIVO = `https://api.github.com/repos/${repo.owner}/${repo.nombre}/contents/${repo.archivo}`

function cabeceras(): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.value}`,
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

function aBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto)
  let binario = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binario)
}

function deBase64(b64: string): string {
  const binario = atob(b64.replace(/\s/g, ''))
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Mismo formato que el archivo del repo: la cuenta arriba y un movimiento por línea. */
export function serializar(d: DatosMovimientos): string {
  const cuenta = d.cuenta ? `  "cuenta": ${JSON.stringify(d.cuenta)},\n` : ''
  if (d.movimientos.length === 0) return `{\n${cuenta}  "movimientos": []\n}\n`
  const lineas = d.movimientos.map((m) => `    ${JSON.stringify(m)}`)
  return `{\n${cuenta}  "movimientos": [\n${lineas.join(',\n')}\n  ]\n}\n`
}

function mensajeError(estado: number, escribiendo: boolean): string {
  if (estado === 401) return 'La llave de GitHub no es válida o venció. Revísala en Conexión con GitHub.'
  if (estado === 403)
    return escribiendo
      ? 'La llave no tiene permiso para guardar. Debe tener Contents: Read and write.'
      : 'GitHub no dejó leer el archivo con esta llave.'
  if (estado === 404) return 'La llave no tiene acceso al repo AglaiaTrack.'
  return `GitHub respondió con un error (${estado}). Intenta de nuevo.`
}

interface Leido {
  sha: string
  datos: DatosMovimientos
}

export async function leerRemoto(): Promise<Leido> {
  let r: Response
  try {
    r = await fetch(`${URL_ARCHIVO}?ref=${repo.rama}`, { headers: cabeceras(), cache: 'no-store' })
  } catch {
    throw new ErrorGitHub('No hay conexión con GitHub. Revisa tu internet.')
  }
  if (!r.ok) throw new ErrorGitHub(mensajeError(r.status, false))
  const json = await r.json()
  const datos = JSON.parse(deBase64(json.content)) as DatosMovimientos
  return { sha: json.sha, datos: { ...datos, movimientos: Array.isArray(datos.movimientos) ? datos.movimientos : [] } }
}

/**
 * Lee el archivo más reciente, aplica el cambio y lo guarda como commit.
 * Si alguien guardó en medio (conflicto de sha), vuelve a leer y reintenta.
 */
export async function aplicarCambio(
  cambio: (d: DatosMovimientos) => DatosMovimientos,
  mensaje: string,
): Promise<DatosMovimientos> {
  for (let intento = 0; intento < 3; intento++) {
    const { sha, datos } = await leerRemoto()
    const nuevos = cambio(structuredClone(datos))
    let r: Response
    try {
      r = await fetch(URL_ARCHIVO, {
        method: 'PUT',
        headers: { ...cabeceras(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: mensaje, content: aBase64(serializar(nuevos)), sha, branch: repo.rama }),
      })
    } catch {
      throw new ErrorGitHub('No hay conexión con GitHub. No se guardó.')
    }
    if (r.ok) return nuevos
    if (r.status === 409 || r.status === 422) continue
    throw new ErrorGitHub(mensajeError(r.status, true))
  }
  throw new ErrorGitHub('Otro cambio se guardó al mismo tiempo. Intenta de nuevo.')
}
