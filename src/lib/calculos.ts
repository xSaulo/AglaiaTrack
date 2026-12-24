import type { Movimiento, TipoMovimiento } from '../types'

export interface Totales {
  ventas: number
  inversionTarjeta: number
  inversionEfectivo: number
  pagosTarjeta: number
  /** Lo que se debe hoy en la tarjeta: compras con tarjeta − pagos. */
  deudaTarjeta: number
  /** Dinero de las ventas que queda: ventas − inversión en efectivo − pagos de tarjeta. */
  gananciasActuales: number
  /** Todo lo invertido en el negocio, con tarjeta y en efectivo. */
  totalInvertido: number
  /** Ganancias actuales menos la deuda de la tarjeta: lo que de verdad queda libre. */
  balanceNeto: number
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
  }
}

/** Movimientos ordenados del más reciente al más antiguo. */
export function ordenar<T extends Movimiento>(movs: T[]): T[] {
  return [...movs].sort((a, b) => (a.fecha === b.fecha ? b.id.localeCompare(a.id) : b.fecha.localeCompare(a.fecha)))
}
