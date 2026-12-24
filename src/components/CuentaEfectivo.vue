<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EstadoCuenta } from '../lib/calculos'
import { agregar, conectado, guardarCuenta } from '../lib/almacen'
import { dinero } from '../lib/formato'
import { fechaLarga, parseFecha } from '../lib/fechas'
import { hoyTexto } from '../lib/fechas-hoy'
import { config } from '../config'

const props = defineProps<{ estado: EstadoCuenta }>()
const emit = defineEmits<{ aviso: [texto: string] }>()

type Panel = null | 'saldo' | 'cuadrar'
const panel = ref<Panel>(null)
const trabajando = ref(false)
const error = ref('')

// Saldo inicial
const saldo = ref<number | null>(null)
const desde = ref('')
function abrirSaldo() {
  saldo.value = props.estado.saldoInicial
  desde.value = props.estado.desde ?? hoyTexto()
  error.value = ''
  panel.value = panel.value === 'saldo' ? null : 'saldo'
}

async function guardarSaldo() {
  error.value = ''
  if (saldo.value === null || Number.isNaN(Number(saldo.value))) {
    error.value = 'Escribe el saldo.'
    return
  }
  trabajando.value = true
  try {
    emit('aviso', await guardarCuenta({ saldoInicial: Number(saldo.value), desde: desde.value || null }))
    panel.value = null
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'No se pudo guardar.'
  } finally {
    trabajando.value = false
  }
}

// Cuadrar con el banco
const banco = ref<number | null>(null)
const diferencia = computed(() => (banco.value === null ? 0 : Number(banco.value) - props.estado.total))
function abrirCuadrar() {
  banco.value = null
  error.value = ''
  panel.value = panel.value === 'cuadrar' ? null : 'cuadrar'
}

async function cuadrar() {
  error.value = ''
  if (banco.value === null) {
    error.value = 'Escribe el saldo que te muestra el banco.'
    return
  }
  if (diferencia.value === 0) {
    emit('aviso', 'Ya cuadra con el banco.')
    panel.value = null
    return
  }
  trabajando.value = true
  try {
    const msg = await agregar({ fecha: hoyTexto(), tipo: 'ajuste', monto: diferencia.value, descripcion: 'Cuadre con el saldo del banco' })
    emit('aviso', `Ajuste de ${dinero(diferencia.value)}. ${msg}`)
    panel.value = null
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'No se pudo guardar el ajuste.'
  } finally {
    trabajando.value = false
  }
}
</script>

<template>
  <section class="tarjeta cuenta">
    <div class="cuenta__cabeza">
      <div>
        <p class="subtitulo">Efectivo total en cuenta</p>
        <p class="cuenta__total num" :class="{ neg: estado.total < 0 }">{{ dinero(estado.total) }}</p>
        <p class="subtitulo">Donde entran los SINPE</p>
      </div>
      <span class="cuenta__icono" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 10l9-6 9 6" />
          <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
          <path d="M3 20h18" />
        </svg>
      </span>
    </div>

    <ul class="desglose">
      <li v-if="config.mostrarAjustesCuenta || estado.saldoInicial !== 0">
        <span>Saldo inicial{{ estado.desde ? ` (${fechaLarga(parseFecha(estado.desde))})` : '' }}</span>
        <span class="num">{{ dinero(estado.saldoInicial) }}</span>
      </li>
      <li><span>+ Ventas</span><span class="num pos">{{ dinero(estado.ventas) }}</span></li>
      <li><span>− Inversión en efectivo</span><span class="num">{{ dinero(estado.inversionEfectivo) }}</span></li>
      <li><span>− Pagos de tarjeta</span><span class="num">{{ dinero(estado.pagosTarjeta) }}</span></li>
      <li v-if="estado.ajustes !== 0"><span>± Ajustes</span><span class="num">{{ dinero(estado.ajustes) }}</span></li>
    </ul>

    <p v-if="config.mostrarAjustesCuenta && estado.saldoInicial === 0" class="nota">
      Pon el saldo que tenía la cuenta en una fecha, y desde ahí se suman tus movimientos.
    </p>

    <div v-if="config.mostrarAjustesCuenta" class="acciones">
      <button type="button" class="boton" :class="{ activo: panel === 'saldo' }" @click="abrirSaldo">Saldo inicial</button>
      <button type="button" class="boton" :class="{ activo: panel === 'cuadrar' }" @click="abrirCuadrar">Cuadrar con el banco</button>
    </div>

    <form v-if="panel === 'saldo'" class="panel" @submit.prevent="guardarSaldo">
      <div class="fila">
        <label class="campo">
          <span>Saldo de la cuenta</span>
          <input id="cuenta-saldo" v-model.number="saldo" type="number" inputmode="decimal" step="any" />
        </label>
        <label class="campo">
          <span>En la fecha</span>
          <input id="cuenta-desde" v-model="desde" type="date" />
        </label>
      </div>
      <p class="nota">Es el saldo al empezar ese día: se suman los movimientos desde esa fecha, incluida.</p>
      <p v-if="!conectado" class="nota">Sin la llave de GitHub esto no se puede guardar aquí: pídemelo por el chat.</p>
      <button type="submit" class="boton boton--fuerte" :disabled="trabajando || !conectado">
        {{ trabajando ? 'Guardando…' : 'Guardar saldo inicial' }}
      </button>
    </form>

    <form v-if="panel === 'cuadrar'" class="panel" @submit.prevent="cuadrar">
      <label class="campo">
        <span>¿Cuánto te muestra el banco hoy?</span>
        <input id="cuenta-banco" v-model.number="banco" type="number" inputmode="decimal" step="any" />
      </label>
      <p v-if="banco !== null" class="nota">
        {{ diferencia === 0 ? 'Ya cuadra.' : `Se agrega un ajuste de ${diferencia > 0 ? '+' : ''}${dinero(diferencia)}.` }}
      </p>
      <button type="submit" class="boton boton--fuerte" :disabled="trabajando">
        {{ trabajando ? 'Guardando…' : 'Cuadrar' }}
      </button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>

<style scoped>
.cuenta {
  display: grid;
  gap: 0.9rem;
}

.cuenta__cabeza {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.cuenta__total {
  font-family: var(--fuente-titulos);
  font-size: 2.3rem;
  font-weight: 600;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.cuenta__total.neg {
  color: var(--color-negativo);
}

.cuenta__icono {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: none;
  border-radius: 23px 23px 12px 12px;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-dorado);
}

.cuenta__icono svg {
  width: 24px;
  height: 24px;
}

.desglose {
  list-style: none;
  margin: 0;
  padding: 0.75rem 0.85rem;
  border-radius: var(--radio-chico);
  background: var(--color-fondo);
  display: grid;
  gap: 0.35rem;
  font-size: 0.85rem;
}

.desglose li {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
}

.desglose li span:first-child {
  color: var(--color-texto-suave);
}

.desglose .num {
  font-weight: 700;
}

.desglose .pos {
  color: var(--tipo-venta);
}

.nota {
  font-size: 0.8rem;
  color: var(--color-texto-suave);
}

.acciones {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.boton {
  min-height: 44px;
  padding: 0 0.75rem;
  border: 1px solid var(--color-borde);
  border-radius: 12px;
  background: var(--color-superficie);
  color: var(--aglaia-ciruela);
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.boton.activo {
  border-color: var(--aglaia-dorado);
  background: var(--color-acento-suave);
}

.boton--fuerte {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
}

.boton:disabled {
  opacity: 0.6;
}

.panel {
  display: grid;
  gap: 0.6rem;
  padding: 0.85rem;
  border-radius: var(--radio-chico);
  border: 1px dashed var(--aglaia-dorado);
}

.fila {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.campo {
  display: grid;
  gap: 0.3rem;
}

.campo span {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-texto-suave);
}

.campo input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  min-height: 44px;
  padding: 0 0.8rem;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

.error {
  font-size: 0.85rem;
  color: var(--color-negativo);
}
</style>
