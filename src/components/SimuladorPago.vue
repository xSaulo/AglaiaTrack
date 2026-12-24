<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Totales } from '../lib/calculos'
import { dinero } from '../lib/formato'
import { config } from '../config'

const props = defineProps<{ totales: Totales }>()

const monto = ref<number | null>(null)

const pago = computed(() => (monto.value && monto.value > 0 ? monto.value : 0))
const gananciasDespues = computed(() => props.totales.gananciasActuales - pago.value)
const deudaDespues = computed(() => props.totales.deudaTarjeta - pago.value)

function pagarTodo() {
  monto.value = Math.max(0, props.totales.deudaTarjeta)
}
</script>

<template>
  <section class="tarjeta simulador">
    <h2>Calculadora de pago</h2>
    <p class="simulador__ayuda">
      Escribe cuánto pagarías de la tarjeta {{ config.tarjeta.nombre }} con las ganancias y mira cómo quedarías.
      No guarda nada.
    </p>

    <div class="simulador__fila">
      <input
        v-model.number="monto"
        type="number"
        inputmode="decimal"
        min="0"
        placeholder="Monto a pagar"
        aria-label="Monto a pagar de la tarjeta"
      />
      <button type="button" @click="pagarTodo">Toda la deuda</button>
    </div>

    <dl v-if="pago > 0" class="simulador__resultado">
      <div>
        <dt>Ganancias quedarían en</dt>
        <dd :class="{ negativo: gananciasDespues < 0 }">{{ dinero(gananciasDespues) }}</dd>
      </div>
      <div>
        <dt>Deuda quedaría en</dt>
        <dd :class="{ negativo: deudaDespues < 0 }">{{ dinero(deudaDespues) }}</dd>
      </div>
    </dl>
    <p v-if="pago > 0 && gananciasDespues < 0" class="simulador__aviso">
      Las ganancias actuales no alcanzan para ese pago.
    </p>
  </section>
</template>

<style scoped>
.simulador {
  display: grid;
  gap: 0.75rem;
  padding: 1.25rem;
}

h2 {
  font-size: 1.5rem;
  color: var(--color-primario);
}

.simulador__ayuda {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-texto-suave);
}

.simulador__fila {
  display: flex;
  gap: 0.5rem;
}

input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 1.05rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

input:focus {
  outline: 2px solid var(--color-acento);
  outline-offset: 1px;
}

button {
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0 0.9rem;
  border: none;
  border-radius: 10px;
  background: var(--color-primario);
  color: var(--color-fondo);
  cursor: pointer;
  white-space: nowrap;
}

.simulador__resultado {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0;
}

dt {
  font-size: 0.78rem;
  color: var(--color-texto-suave);
}

dd {
  margin: 0.2rem 0 0;
  font-size: 1.15rem;
  font-weight: 700;
}

.negativo {
  color: var(--color-negativo);
}

.simulador__aviso {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-negativo);
}
</style>
