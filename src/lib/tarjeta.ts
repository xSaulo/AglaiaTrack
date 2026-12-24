import type { Movimiento } from '../types'
import { diasEntre, fechaDelMes, parseFecha, sumarDias } from './fechas'

export interface Periodo {
  /** Primer día del período (el día siguiente al corte anterior). */
  inicio: Date
  /** Día del corte (incluido en el período). */
  corte: Date
  /** Fecha en que vence el pago de este período. */
  pago: Date
  /** Compras con tarjeta dentro del período. */
  cargos: number
}

export interface EstadoPendiente extends Periodo {
  /** Pagos de tarjeta registrados después del corte. */
  pagado: number
  /** Lo que falta pagar de este estado de cuenta. */
  pendiente: number
  diasParaPago: number
  vencido: boolean
}

export interface CicloTarjeta {
  /** Período ya cerrado cuyo pago está por vencer o venció sin pagarse completo. */
  estado: EstadoPendiente | null
  /** Período que sigue abierto y acumulando compras. */
  abierto: Periodo & { diasParaCorte: number }
}

function cargosEntre(movs: Movimiento[], inicio: Date, fin: Date): number {
  return movs
    .filter((m) => m.tipo === 'inversion_tarjeta')
    .filter((m) => {
      const f = parseFecha(m.fecha)
      return f >= inicio && f <= fin
    })
    .reduce((t, m) => t + m.monto, 0)
}

function pagosDesde(movs: Movimiento[], desde: Date): number {
  return movs
    .filter((m) => m.tipo === 'pago_tarjeta' && parseFecha(m.fecha) > desde)
    .reduce((t, m) => t + m.monto, 0)
}

/** Arma el período cuyo corte cae en el mes (anio, mes). */
function periodoConCorteEn(movs: Movimiento[], anio: number, mes: number, diaCorte: number, diaPago: number): Periodo {
  const corte = fechaDelMes(anio, mes, diaCorte)
  const inicio = sumarDias(fechaDelMes(anio, mes - 1, diaCorte), 1)
  const pago = fechaDelMes(anio, mes + 1, diaPago)
  return { inicio, corte, pago, cargos: cargosEntre(movs, inicio, corte) }
}

export function calcularCiclo(movs: Movimiento[], hoy: Date, diaCorte: number, diaPago: number): CicloTarjeta {
  const anio = hoy.getFullYear()
  const mes = hoy.getMonth()

  // El período abierto cierra este mes si aún no pasó el corte; si ya pasó, cierra el mes siguiente.
  const mesCorteAbierto = hoy.getDate() <= diaCorte ? mes : mes + 1
  const abierto = periodoConCorteEn(movs, anio, mesCorteAbierto, diaCorte, diaPago)

  // El último período cerrado es el anterior al abierto.
  const cerrado = periodoConCorteEn(movs, anio, mesCorteAbierto - 1, diaCorte, diaPago)
  const pagado = pagosDesde(movs, cerrado.corte)
  const pendiente = Math.max(0, cerrado.cargos - pagado)
  const diasParaPago = diasEntre(hoy, cerrado.pago)
  const vencido = diasParaPago < 0

  // Se muestra si falta pagar algo, o si aún no vence (para ver que quedó pagado).
  const mostrarEstado = cerrado.cargos > 0 && (pendiente > 0 || !vencido)

  return {
    estado: mostrarEstado ? { ...cerrado, pagado, pendiente, diasParaPago, vencido } : null,
    abierto: { ...abierto, diasParaCorte: diasEntre(hoy, abierto.corte) },
  }
}
