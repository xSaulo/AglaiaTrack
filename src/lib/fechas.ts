/** Convierte 'AAAA-MM-DD' en una fecha local (sin desfase de zona horaria). */
export function parseFecha(texto: string): Date {
  const [a, m, d] = texto.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function hoy(): Date {
  const ahora = new Date()
  return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
}

/** Fecha con el día dado en el mes (año, mes) indicado; corrige meses fuera de rango. */
export function fechaDelMes(anio: number, mes: number, dia: number): Date {
  return new Date(anio, mes, dia)
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias)
}

export function diasEntre(desde: Date, hasta: Date): number {
  const ms = hasta.getTime() - desde.getTime()
  return Math.round(ms / 86_400_000)
}

const formatoCorto = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short' })
const formatoLargo = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' })

export function fechaCorta(fecha: Date): string {
  return formatoCorto.format(fecha).replace('.', '')
}

export function fechaLarga(fecha: Date): string {
  return formatoLargo.format(fecha).replace('.', '')
}
