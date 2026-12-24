/**
 * Tipos de movimiento:
 * - venta:              dinero que entra por ventas a clientes (suma a las ganancias)
 * - inversion_tarjeta:  compra para el negocio pagada con la tarjeta de crédito (suma a la deuda)
 * - inversion_efectivo: compra para el negocio pagada con efectivo de las ganancias (resta de las ganancias)
 * - pago_tarjeta:       pago de la tarjeta hecho con las ganancias (resta de las ganancias y baja la deuda)
 */
export type TipoMovimiento = 'venta' | 'inversion_tarjeta' | 'inversion_efectivo' | 'pago_tarjeta'

export interface Movimiento {
  id: string
  fecha: string // AAAA-MM-DD
  tipo: TipoMovimiento
  monto: number // siempre positivo
  descripcion: string
}

export interface DatosMovimientos {
  movimientos: Movimiento[]
}
