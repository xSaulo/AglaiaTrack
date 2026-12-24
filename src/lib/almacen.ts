import { computed, ref } from 'vue'
import datos from '../data/movimientos.json'
import type { Cuenta, DatosMovimientos, Movimiento, MovimientoVista } from '../types'
import { esLocal } from '../types'
import { aplicarCambio as aplicarEnRepo, leerRemoto, token } from './github'
import { agregarLocal, borrarLocal, borrarLocales, editarLocal } from './locales'
import { infoTipos } from './tipos'

type Datos = Omit<Movimiento, 'id' | 'editado'>

/** Movimientos del repo. Empieza con los del sitio publicado y se refresca desde GitHub si hay llave. */
export const delSitio = ref<Movimiento[]>((datos as DatosMovimientos).movimientos)
export const cuentaSitio = ref<Cuenta>((datos as DatosMovimientos).cuenta ?? { saldoInicial: 0, desde: null })
export const conectado = computed(() => token.value.length > 0)
export const ultimaLectura = ref<Date | null>(null)

/** Siguiente id libre para una fecha: AAAA-MM-DD-01, -02… */
function nuevoId(movs: Movimiento[], fecha: string): string {
  const usados = new Set(movs.map((m) => m.id))
  for (let n = 1; ; n++) {
    const id = `${fecha}-${String(n).padStart(2, '0')}`
    if (!usados.has(id)) return id
  }
}

function ordenar(movs: Movimiento[]): Movimiento[] {
  return [...movs].sort((a, b) => (a.fecha === b.fecha ? a.id.localeCompare(b.id) : a.fecha.localeCompare(b.fecha)))
}

function aplicarLeido(d: DatosMovimientos) {
  delSitio.value = d.movimientos
  cuentaSitio.value = d.cuenta ?? { saldoInicial: 0, desde: null }
  ultimaLectura.value = new Date()
}

export async function refrescar(): Promise<void> {
  if (!conectado.value) return
  const { datos: d } = await leerRemoto()
  aplicarLeido(d)
}

/** Cambia solo los movimientos del repo y deja la cuenta como está. Devuelve los movimientos nuevos. */
async function aplicarCambio(cambio: (movs: Movimiento[]) => Movimiento[], mensaje: string): Promise<Movimiento[]> {
  const d = await aplicarEnRepo((x) => ({ ...x, movimientos: cambio(x.movimientos) }), mensaje)
  aplicarLeido(d)
  return d.movimientos
}

/** Guarda en el repo el saldo inicial de la cuenta y su fecha. */
export async function guardarCuenta(cuenta: Cuenta): Promise<string> {
  if (!conectado.value) throw new Error('Para guardar el saldo inicial conecta tu llave de GitHub, o pídemelo por el chat.')
  const d = await aplicarEnRepo((x) => ({ cuenta, movimientos: x.movimientos }), `AGLAIA: saldo inicial de la cuenta ${cuenta.saldoInicial} desde ${cuenta.desde ?? 'el inicio'}`)
  aplicarLeido(d)
  return 'Saldo inicial guardado en el sitio.'
}

function resumen(d: Datos): string {
  return `${infoTipos[d.tipo].etiqueta} ${d.monto} (${d.fecha}): ${d.descripcion}`
}

/** Devuelve el texto del aviso para mostrar. */
export async function agregar(d: Datos): Promise<string> {
  if (!conectado.value) {
    const ok = agregarLocal(d)
    return ok ? 'Guardado en este teléfono.' : 'Se agregó, pero este navegador no deja guardarlo.'
  }
  delSitio.value = await aplicarCambio(
    (movs) => ordenar([...movs, { id: nuevoId(movs, d.fecha), ...d }]),
    `AGLAIA: agregar ${resumen(d)}`,
  )
  return 'Guardado en el sitio. En otros teléfonos se ve en 1 o 2 minutos.'
}

export async function editar(m: MovimientoVista, d: Datos): Promise<string> {
  if (esLocal(m)) {
    editarLocal(m.id, d)
    return 'Cambios guardados en este teléfono.'
  }
  const editado = new Date().toISOString()
  delSitio.value = await aplicarCambio((movs) => {
    if (!movs.some((x) => x.id === m.id)) throw new Error('Ese movimiento ya no existe en el sitio.')
    return ordenar(movs.map((x) => (x.id === m.id ? { id: x.id, ...d, editado } : x)))
  }, `AGLAIA: editar ${m.id} → ${resumen(d)}`)
  return 'Cambios guardados en el sitio.'
}

export async function eliminar(m: MovimientoVista): Promise<string> {
  if (esLocal(m)) {
    borrarLocal(m.id)
    return `Movimiento eliminado: ${m.descripcion}.`
  }
  delSitio.value = await aplicarCambio(
    (movs) => movs.filter((x) => x.id !== m.id),
    `AGLAIA: eliminar ${m.id} (${m.descripcion})`,
  )
  return `Movimiento eliminado del sitio: ${m.descripcion}.`
}

/** Sube al repo los movimientos guardados en el teléfono y los quita de aquí. */
export async function subirLocales(lista: Movimiento[]): Promise<string> {
  if (!lista.length) return 'No hay nada que subir.'
  delSitio.value = await aplicarCambio((movs) => {
    let todos = [...movs]
    for (const m of lista) {
      const { fecha, tipo, monto, descripcion } = m
      todos = [...todos, { id: nuevoId(todos, fecha), fecha, tipo, monto, descripcion }]
    }
    return ordenar(todos)
  }, `AGLAIA: subir ${lista.length} movimientos del teléfono`)
  borrarLocales(lista.map((m) => m.id))
  return `${lista.length} ${lista.length === 1 ? 'movimiento subido' : 'movimientos subidos'} al sitio.`
}

export interface ResultadoPago {
  mensaje: string
  /** La venta que resulta del pago. */
  venta: Omit<Movimiento, 'id'>
  /** Lo que el cliente sigue debiendo después del pago. */
  resto: number
  /** false cuando el pendiente está en el sitio y no hay llave: hay que mandármelo. */
  guardado: boolean
}

/**
 * Un cliente pagó (todo o un abono) un pago pendiente.
 * Pago completo: el pendiente pasa a ser venta con la fecha del pago.
 * Abono: se crea la venta del abono y el pendiente baja a lo que falta.
 */
export async function registrarPago(p: MovimientoVista, abono: number, fecha: string): Promise<ResultadoPago> {
  const resto = Math.max(0, p.monto - abono)
  const venta = { fecha, tipo: 'venta' as const, monto: abono, descripcion: p.descripcion }
  const pendienteRestante = { fecha: p.fecha, tipo: 'pendiente' as const, monto: resto, descripcion: p.descripcion }
  const textoResto = resto > 0 ? ' Queda un saldo pendiente.' : ''

  if (esLocal(p)) {
    if (resto > 0) {
      editarLocal(p.id, pendienteRestante)
      agregarLocal(venta)
    } else {
      editarLocal(p.id, venta)
    }
    return { mensaje: `Pago registrado en este teléfono.${textoResto}`, venta, resto, guardado: true }
  }

  if (!conectado.value) {
    return { mensaje: 'Este pendiente está en el sitio: mándame el texto para actualizarlo.', venta, resto, guardado: false }
  }

  const editado = new Date().toISOString()
  delSitio.value = await aplicarCambio((movs) => {
    if (!movs.some((x) => x.id === p.id)) throw new Error('Ese pendiente ya no existe en el sitio.')
    if (resto > 0) {
      const cambiados = movs.map((x) => (x.id === p.id ? { ...x, monto: resto, editado } : x))
      return ordenar([...cambiados, { id: nuevoId(cambiados, fecha), ...venta }])
    }
    // Pago completo: el pendiente se convierte en venta (con un id nuevo según la fecha del pago).
    const sin = movs.filter((x) => x.id !== p.id)
    return ordenar([...sin, { id: nuevoId(sin, fecha), ...venta, editado }])
  }, `AGLAIA: ${resto > 0 ? 'abono' : 'pago'} de pendiente ${p.id} (${p.descripcion}): ${abono}`)

  return { mensaje: `Pago guardado en el sitio.${textoResto}`, venta, resto, guardado: true }
}
