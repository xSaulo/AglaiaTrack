import type { Cuenta, Movimiento, TipoMovimiento } from '../types'

export interface Totales {
  ventas: number
  inversionTarjeta: number
  inversionEfectivo: number
  pagosTarjeta: number
  /** Lo que se debe hoy en la tarjeta: compras con tarjeta − pagos. */
  deudaTarjeta: number
  /** Disponible de ventas: ventas − inversión en efectivo − pagos de tarjeta. */
  gananciasActuales: number
  /** Todo lo invertido en el negocio, con tarjeta y en efectivo. */
  totalInvertido: number
  /** Ganancia real: disponible de ventas menos la deuda de la tarjeta (= ventas − inversión en efectivo − compras con tarjeta). */
  balanceNeto: number
  /** Lo que los clientes todavía deben. No cuenta en ventas ni ganancias. */
  pendientes: number
}

function suma(movs: Movimiento[], tipo: TipoMovimiento): number {
  return movs.filter((m) => m.tipo === tipo).reduce((total, m) => total + m.monto, 0)
}

export function calcularTotales(movs: Movimiento[]): Totales {
  const ventas = suma(movs, 'venta')
  const inversionTarjeta = suma(movs, 'inversion_tarjeta')
  const inversionEfectivo = suma(movs, 'inversion_efectivo')
  const pagosTarjeta = suma(movs, 'pago_tarjeta')

  const deudaTarjeta = inversionTarjeta - pagosTarjeta
  const gananciasActuales = ventas - inversionEfectivo - pagosTarjeta

  return {
    ventas,
    inversionTarjeta,
    inversionEfectivo,
    pagosTarjeta,
    deudaTarjeta,
    gananciasActuales,
    totalInvertido: inversionTarjeta + inversionEfectivo,
    balanceNeto: gananciasActuales - deudaTarjeta,
    pendientes: suma(movs, 'pendiente'),
  }
}

export interface EstadoCuenta {
  saldoInicial: number
  desde: string | null
  ventas: number
  inversionEfectivo: number
  pagosTarjeta: number
  ajustes: number
  /** Saldo inicial + ventas − inversión en efectivo − pagos de tarjeta ± ajustes, desde la fecha. */
  total: number
}

/** Efectivo total en la cuenta donde entran los SINPE. */
export function calcularCuenta(movs: Movimiento[], cuenta: Cuenta): EstadoCuenta {
  const dentro = movs.filter((m) => !cuenta.desde || m.fecha >= cuenta.desde)
  const ventas = suma(dentro, 'venta')
  const inversionEfectivo = suma(dentro, 'inversion_efectivo')
  const pagosTarjeta = suma(dentro, 'pago_tarjeta')
  const ajustes = suma(dentro, 'ajuste')
  return {
    saldoInicial: cuenta.saldoInicial,
    desde: cuenta.desde,
    ventas,
    inversionEfectivo,
    pagosTarjeta,
    ajustes,
    total: cuenta.saldoInicial + ventas - inversionEfectivo - pagosTarjeta + ajustes,
  }
}

/** Movimientos ordenados del más reciente al más antiguo. */
export function ordenar<T extends Movimiento>(movs: T[]): T[] {
  return [...movs].sort((a, b) => (a.fecha === b.fecha ? b.id.localeCompare(a.id) : b.fecha.localeCompare(a.fecha)))
}
