/** Abre el menú de compartir del teléfono; si no hay, copia el texto. Devuelve qué pasó. */
export async function compartirTexto(texto: string): Promise<'compartido' | 'copiado' | 'cancelado' | 'error'> {
  if (navigator.share) {
    try {
      await navigator.share({ text: texto })
      return 'compartido'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelado'
    }
  }
  return (await copiarTexto(texto)) ? 'copiado' : 'error'
}

export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}
