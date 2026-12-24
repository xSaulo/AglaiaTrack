import { ref } from 'vue'
import type { Movimiento } from '../types'

const CLAVE = 'aglaia-movimientos-locales'

function leer(): Movimiento[] {
  try {
    const texto = localStorage.getItem(CLAVE)
    const lista = texto ? JSON.parse(texto) : []
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

function guardar(lista: Movimiento[]): boolean {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista))
    return true
  } catch {
    return false
  }
}

/** Movimientos guardados solo en este navegador. */
export const locales = ref<Movimiento[]>(leer())

export function agregarLocal(mov: Omit<Movimiento, 'id'>): boolean {
  const nuevo: Movimiento = { ...mov, id: `local-${Date.now()}` }
  locales.value = [...locales.value, nuevo]
  return guardar(locales.value)
}

export function editarLocal(id: string, cambios: Omit<Movimiento, 'id'>): boolean {
  locales.value = locales.value.map((m) => (m.id === id ? { ...cambios, id } : m))
  return guardar(locales.value)
}

export function borrarLocal(id: string) {
  locales.value = locales.value.filter((m) => m.id !== id)
  guardar(locales.value)
}

export function borrarLocales(ids: string[]) {
  const quitar = new Set(ids)
  locales.value = locales.value.filter((m) => !quitar.has(m.id))
  guardar(locales.value)
}

/** Clave para saber si un movimiento local ya está en movimientos.json. */
export function huella(m: Movimiento): string {
  return [m.fecha, m.tipo, m.monto, m.descripcion.trim().toLowerCase()].join('|')
}

/** Texto listo para pegar en el chat y pasarlo a movimientos.json. */
export function textoParaEnviar(lista: Movimiento[]): string {
  const limpios = lista.map(({ fecha, tipo, monto, descripcion }) => ({ fecha, tipo, monto, descripcion }))
  return `Movimientos de AGLAIA para subir:\n${JSON.stringify(limpios, null, 2)}`
}
