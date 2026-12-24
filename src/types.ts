/**
 * Tipos de movimiento:
 * - venta:              dinero que entra por ventas a clientes (suma a las ganancias)
 * - inversion_tarjeta:  compra para el negocio pagada con la tarjeta de crédito (suma a la deuda)
 * - inversion_efectivo: compra para el negocio pagada con efectivo de las ganancias (resta de las ganancias)
 * - pago_tarjeta:       pago de la tarjeta hecho con las ganancias (resta de las ganancias y baja la deuda)
 * - pendiente:          lo que un cliente todavía debe (no cuenta en ventas ni ganancias hasta que paga)
 * - ajuste:             cuadra el efectivo en cuenta con el banco; monto positivo o negativo, no toca ganancias
 */
export type TipoMovimiento = 'venta' | 'inversion_tarjeta' | 'inversion_efectivo' | 'pago_tarjeta' | 'pendiente' | 'ajuste'

export interface Movimiento {
  id: string
  fecha: string // AAAA-MM-DD
  tipo: TipoMovimiento
  monto: number // positivo; solo un ajuste puede ser negativo
  descripcion: string
  /** Fecha y hora de la última edición hecha desde el sitio (ISO). */
  editado?: string
}

/** Cuenta donde entran los SINPE y está todo el efectivo. */
export interface Cuenta {
  /** Saldo de la cuenta en la fecha "desde". */
  saldoInicial: number
  /** AAAA-MM-DD. Desde esa fecha se suman los movimientos. Sin fecha, se cuentan todos. */
  desde: string | null
}

export interface DatosMovimientos {
  cuenta?: Cuenta
  movimientos: Movimiento[]
}

/** Movimiento guardado solo en el navegador de este teléfono. */
export interface MovimientoLocal extends Movimiento {
  local: true
  /** true cuando ya existe el mismo movimiento en movimientos.json. */
  subido: boolean
}

export type MovimientoVista = Movimiento | MovimientoLocal

export function esLocal(m: MovimientoVista): m is MovimientoLocal {
  return 'local' in m && m.local === true
}
