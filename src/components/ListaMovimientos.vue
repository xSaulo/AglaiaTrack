<script setup lang="ts">
import { computed, ref } from 'vue'
import { esLocal, type MovimientoVista, type TipoMovimiento } from '../types'
import { borrarLocal } from '../lib/locales'
import { infoTipos } from '../lib/tipos'
import { dinero } from '../lib/formato'
import { fechaLarga, parseFecha } from '../lib/fechas'

const props = defineProps<{ movimientos: MovimientoVista[] }>()

type Filtro = 'todos' | TipoMovimiento
const filtro = ref<Filtro>('todos')

const opciones: { valor: Filtro; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'venta', texto: infoTipos.venta.corta },
  { valor: 'inversion_tarjeta', texto: infoTipos.inversion_tarjeta.corta },
  { valor: 'inversion_efectivo', texto: infoTipos.inversion_efectivo.corta },
  { valor: 'pago_tarjeta', texto: infoTipos.pago_tarjeta.corta },
]

const confirmar = ref<string | null>(null)

const visibles = computed(() =>
  filtro.value === 'todos' ? props.movimientos : props.movimientos.filter((m) => m.tipo === filtro.value),
)
</script>

<template>
  <section class="tarjeta lista">
    <h2>Movimientos</h2>

    <div class="filtros" role="tablist" aria-label="Filtrar movimientos">
      <button
        v-for="op in opciones"
        :key="op.valor"
        type="button"
        role="tab"
        :aria-selected="filtro === op.valor"
        :class="{ activo: filtro === op.valor }"
        @click="filtro = op.valor"
      >
        {{ op.texto }}
      </button>
    </div>

    <p v-if="visibles.length === 0" class="vacio">Todavía no hay movimientos aquí.</p>

    <ul v-else>
      <li
        v-for="m in visibles"
        :key="m.id"
        class="mov"
        :class="[`mov--${infoTipos[m.tipo].clase}`, { 'mov--local': esLocal(m) }]"
      >
        <div class="mov__info">
          <p class="mov__descripcion">{{ m.descripcion }}</p>
          <p class="mov__meta">{{ infoTipos[m.tipo].etiqueta }} · {{ fechaLarga(parseFecha(m.fecha)) }}</p>
          <p v-if="esLocal(m)" class="mov__local">
            Solo en este teléfono
            <template v-if="confirmar === m.id">
              · <button type="button" class="mini mini--peligro" @click="borrarLocal(m.id)">Borrar</button>
              <button type="button" class="mini" @click="confirmar = null">Cancelar</button>
            </template>
            <button v-else type="button" class="mini" @click="confirmar = m.id">Quitar</button>
          </p>
        </div>
        <p class="mov__monto">{{ infoTipos[m.tipo].signo }} {{ dinero(m.monto) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.lista {
  padding: 1.25rem;
}

h2 {
  font-size: 1.5rem;
  color: var(--color-primario);
  margin-bottom: 0.75rem;
}

.filtros {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  margin-bottom: 0.75rem;
  scrollbar-width: none;
}

.filtros button {
  font: inherit;
  font-size: 0.85rem;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
  color: var(--color-texto);
  cursor: pointer;
  white-space: nowrap;
}

.filtros button.activo {
  background: var(--color-primario);
  border-color: var(--color-primario);
  color: var(--color-fondo);
}

.vacio {
  margin: 0;
  color: var(--color-texto-suave);
  font-size: 0.9rem;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.mov {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 0 0.8rem 0.75rem;
  border-bottom: 1px solid var(--color-borde);
  border-left: 3px solid var(--color-borde);
}

.mov:last-child {
  border-bottom: none;
}

.mov--venta {
  border-left-color: var(--color-positivo);
}
.mov--tarjeta {
  border-left-color: var(--color-primario);
}
.mov--efectivo {
  border-left-color: var(--color-acento);
}
.mov--pago {
  border-left-color: var(--color-primario-suave);
}

.mov__info {
  min-width: 0;
}

.mov__descripcion {
  margin: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.mov__meta {
  margin: 0.15rem 0 0;
  font-size: 0.78rem;
  color: var(--color-texto-suave);
}

.mov--local {
  background: linear-gradient(90deg, rgba(216, 178, 110, 0.14), transparent 70%);
}

.mov__local {
  margin: 0.25rem 0 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #8a6a2c;
}

.mini {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.25rem 0.6rem;
  min-height: 32px;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
  color: var(--color-texto);
  cursor: pointer;
}

.mini--peligro {
  background: var(--color-negativo);
  border-color: var(--color-negativo);
  color: #fff;
}

.mov__monto {
  margin: 0;
  font-weight: 700;
  white-space: nowrap;
}

.mov--venta .mov__monto {
  color: var(--color-positivo);
}
</style>
