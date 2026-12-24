<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { esLocal, type Movimiento, type MovimientoVista } from '../types'
import { registrarPago, type ResultadoPago } from '../lib/almacen'
import { compartirTexto, copiarTexto } from '../lib/compartir'
import { dinero } from '../lib/formato'
import { fechaLarga, parseFecha } from '../lib/fechas'
import { hoyTexto } from '../lib/fechas-hoy'
import Hoja from './Hoja.vue'

const props = defineProps<{ pendiente: MovimientoVista | null }>()
const emit = defineEmits<{ cerrar: []; aviso: [texto: string] }>()

const abono = ref<number | null>(null)
const fecha = ref(hoyTexto())
const guardando = ref(false)
const error = ref('')
const resultado = ref<ResultadoPago | null>(null)
const estadoCopia = ref('')

// Cada vez que se abre con otro pendiente, empieza de cero con el monto completo.
watch(
  () => props.pendiente,
  (p) => {
    abono.value = p?.monto ?? null
    fecha.value = hoyTexto()
    error.value = ''
    resultado.value = null
    estadoCopia.value = ''
  },
)

const esParcial = computed(() => !!props.pendiente && !!abono.value && abono.value < props.pendiente.monto)

async function confirmar() {
  const p = props.pendiente
  if (!p) return
  const valor = Number(abono.value)
  error.value = ''
  if (!valor || valor <= 0) {
    error.value = 'Escribe cuánto pagó.'
    return
  }
  if (valor > p.monto) {
    error.value = `No puede ser más de lo pendiente (${dinero(p.monto)}).`
    return
  }
  guardando.value = true
  try {
    resultado.value = await registrarPago(p, valor, fecha.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'No se pudo registrar el pago.'
  } finally {
    guardando.value = false
  }
}

const texto = computed(() => {
  const p = props.pendiente
  const r = resultado.value
  if (!p || !r) return ''
  const lineas = [
    'AGLAIA · pago recibido',
    `${p.descripcion}: ${dinero(r.venta.monto)} el ${fechaLarga(parseFecha(r.venta.fecha))}.`,
    r.resto > 0 ? `Sigue pendiente ${dinero(r.resto)}.` : 'Ya no debe nada.',
  ]
  if (!r.guardado) lineas.push('Actualízalo en el sitio, por favor.')
  return lineas.join('\n')
})

const json = computed(() => {
  const p = props.pendiente
  const r = resultado.value
  if (!p || !r) return ''
  if (esLocal(p)) {
    // Pendiente que estaba solo en el teléfono: lo que hay que subir.
    const movs: Omit<Movimiento, 'id'>[] = [r.venta]
    if (r.resto > 0) movs.push({ fecha: p.fecha, tipo: 'pendiente', monto: r.resto, descripcion: p.descripcion })
    return `Movimientos de AGLAIA para subir:\n${JSON.stringify(movs, null, 2)}`
  }
  return `Pago de pendiente de AGLAIA:\n${JSON.stringify(
    { pendiente_id: p.id, venta: r.venta, queda_pendiente: r.resto },
    null,
    2,
  )}`
})

async function enviar() {
  const estado = await compartirTexto(`${texto.value}\n\n${json.value}`)
  estadoCopia.value =
    estado === 'copiado' ? 'Tu teléfono no abrió el menú de compartir; copié el texto para que lo pegues.' : estado === 'error' ? 'No pude abrir el menú ni copiar.' : ''
}

async function copiar() {
  estadoCopia.value = (await copiarTexto(json.value)) ? 'JSON copiado.' : 'No se pudo copiar en este navegador.'
}

function listo() {
  if (resultado.value) emit('aviso', resultado.value.mensaje)
  emit('cerrar')
}
</script>

<template>
  <Hoja :abierta="!!pendiente" titulo="Registrar pago" @cerrar="resultado ? listo() : emit('cerrar')">
    <section v-if="pendiente" class="pago">
      <h2>{{ resultado ? 'Pago registrado' : 'Ya pagó' }}</h2>
      <p class="sub">
        {{ pendiente.descripcion }} · debía <strong class="num">{{ dinero(pendiente.monto) }}</strong>
      </p>

      <form v-if="!resultado" @submit.prevent="confirmar">
        <div class="fila">
          <label class="campo">
            <span>¿Cuánto pagó?</span>
            <input id="pago-abono" v-model.number="abono" type="number" inputmode="decimal" min="0" step="any" />
          </label>
          <label class="campo">
            <span>Fecha del pago</span>
            <input id="pago-fecha" v-model="fecha" type="date" />
          </label>
        </div>
        <p class="nota">
          {{ esParcial ? `Es un abono: queda pendiente ${dinero(pendiente.monto - (abono ?? 0))}.` : 'Pago completo: pasa a ser venta.' }}
        </p>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit" class="boton" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Confirmar pago' }}</button>
      </form>

      <div v-else class="hecho">
        <p class="mensaje">{{ resultado.mensaje }}</p>
        <pre class="texto">{{ texto }}</pre>
        <div class="acciones">
          <button type="button" class="boton" @click="enviar">Enviar texto</button>
          <button type="button" class="boton boton--suave" @click="copiar">Copiar JSON</button>
        </div>
        <p v-if="estadoCopia" class="nota">{{ estadoCopia }}</p>
        <button type="button" class="listo" @click="listo">Listo</button>
      </div>
    </section>
  </Hoja>
</template>

<style scoped>
.pago {
  display: grid;
  gap: 0.9rem;
}

h2 {
  font-family: var(--fuente-titulos);
  font-size: 1.7rem;
  font-weight: 600;
}

.sub {
  font-size: 0.88rem;
  color: var(--color-texto-suave);
  margin-top: -0.5rem;
}

form,
.hecho {
  display: grid;
  gap: 0.8rem;
}

.fila {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.campo {
  display: grid;
  gap: 0.3rem;
}

.campo span {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-texto-suave);
}

.campo input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  padding: 0.7rem 0.8rem;
  min-height: 44px;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

.nota {
  font-size: 0.82rem;
  color: var(--color-texto-suave);
}

.error {
  font-size: 0.85rem;
  color: var(--color-negativo);
}

.mensaje {
  font-weight: 600;
  color: var(--color-positivo);
}

.texto {
  margin: 0;
  white-space: pre-wrap;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 0.8rem;
  border-radius: 12px;
  background: var(--color-fondo);
}

.acciones {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.boton {
  min-height: 48px;
  border: none;
  border-radius: 14px;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(217, 185, 126, 0.5);
}

.boton:disabled {
  opacity: 0.7;
}

.boton--suave {
  background: var(--color-acento-suave);
  color: var(--aglaia-ciruela);
}

.listo {
  min-height: 44px;
  border: 1px solid var(--color-borde);
  border-radius: 14px;
  background: var(--color-superficie);
  font-weight: 600;
  cursor: pointer;
}
</style>
