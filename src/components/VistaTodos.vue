<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { MovimientoVista, TipoMovimiento } from '../types'
import { infoTipos } from '../lib/tipos'
import { config } from '../config'
import { dinero } from '../lib/formato'
import FilaMovimiento from './FilaMovimiento.vue'

const props = defineProps<{ movimientos: MovimientoVista[] }>()
const emit = defineEmits<{ cerrar: []; editar: [m: MovimientoVista]; pagar: [m: MovimientoVista] }>()

const busqueda = ref('')
const tipo = ref<'todos' | TipoMovimiento>('todos')
const desde = ref('')
const hasta = ref('')

const tipos: ('todos' | TipoMovimiento)[] = [
  'todos',
  'venta',
  'inversion_tarjeta',
  'inversion_efectivo',
  'pago_tarjeta',
  'pendiente',
  ...(config.mostrarAjustesCuenta ? (['ajuste'] as const) : []),
]

function normal(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const filtrados = computed(() => {
  const q = normal(busqueda.value.trim())
  return props.movimientos.filter(
    (m) =>
      (tipo.value === 'todos' || m.tipo === tipo.value) &&
      (!desde.value || m.fecha >= desde.value) &&
      (!hasta.value || m.fecha <= hasta.value) &&
      (!q || normal(m.descripcion).includes(q) || String(m.monto).includes(q)),
  )
})

const totales = computed(() => {
  const t: Record<TipoMovimiento, number> = { venta: 0, inversion_tarjeta: 0, inversion_efectivo: 0, pago_tarjeta: 0, pendiente: 0, ajuste: 0 }
  for (const m of filtrados.value) t[m.tipo] += m.monto
  return t
})

const hayFiltros = computed(() => !!(busqueda.value || tipo.value !== 'todos' || desde.value || hasta.value))

function limpiar() {
  busqueda.value = ''
  tipo.value = 'todos'
  desde.value = ''
  hasta.value = ''
}

function tecla(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('cerrar')
}
onMounted(() => {
  document.body.style.overflow = 'hidden'
  addEventListener('keydown', tecla)
})
onBeforeUnmount(() => {
  document.body.style.overflow = ''
  removeEventListener('keydown', tecla)
})
</script>

<template>
  <div class="vista" role="dialog" aria-modal="true" aria-label="Revisar todos los movimientos">
    <header class="vista__cabeza">
      <button type="button" class="volver" aria-label="Volver" @click="emit('cerrar')">←</button>
      <div>
        <h2>Revisar todo</h2>
        <p class="sub">{{ filtrados.length }} de {{ movimientos.length }} movimientos</p>
      </div>
    </header>

    <div class="contenedor vista__cuerpo">
      <div class="tarjeta filtros">
        <input id="todos-buscar" v-model="busqueda" type="search" placeholder="Buscar por descripción o monto" aria-label="Buscar" />
        <div class="chips">
          <button
            v-for="t in tipos"
            :key="t"
            type="button"
            :class="{ activo: tipo === t }"
            :aria-pressed="tipo === t"
            @click="tipo = t"
          >
            {{ t === 'todos' ? 'Todos' : infoTipos[t].corta }}
          </button>
        </div>
        <div class="rango">
          <label>
            <span>Desde</span>
            <input id="todos-desde" v-model="desde" type="date" />
          </label>
          <label>
            <span>Hasta</span>
            <input id="todos-hasta" v-model="hasta" type="date" />
          </label>
        </div>
        <button v-if="hayFiltros" type="button" class="limpiar" @click="limpiar">Quitar filtros</button>
      </div>

      <div class="tarjeta resumen">
        <p class="titulo-seccion">Totales de lo filtrado</p>
        <dl>
          <div><dt>Ventas</dt><dd class="num c-venta">{{ dinero(totales.venta) }}</dd></div>
          <div><dt>Con tarjeta</dt><dd class="num c-tarjeta">{{ dinero(totales.inversion_tarjeta) }}</dd></div>
          <div><dt>En efectivo</dt><dd class="num c-efectivo">{{ dinero(totales.inversion_efectivo) }}</dd></div>
          <div><dt>Pagos tarjeta</dt><dd class="num c-pago">{{ dinero(totales.pago_tarjeta) }}</dd></div>
          <div><dt>Pendientes</dt><dd class="num c-pendiente">{{ dinero(totales.pendiente) }}</dd></div>
          <div v-if="config.mostrarAjustesCuenta"><dt>Ajustes</dt><dd class="num">{{ dinero(totales.ajuste) }}</dd></div>
          <div><dt>Ventas − efectivo − pagos</dt><dd class="num">{{ dinero(totales.venta - totales.inversion_efectivo - totales.pago_tarjeta) }}</dd></div>
        </dl>
      </div>

      <div class="tarjeta">
        <p v-if="filtrados.length === 0" class="vacio">Nada coincide con esos filtros.</p>
        <ul v-else>
          <FilaMovimiento
            v-for="m in filtrados"
            :key="m.id"
            :m="m"
            mostrar-fecha
            @editar="emit('editar', $event)"
            @pagar="emit('pagar', $event)"
          />
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vista {
  position: fixed;
  inset: 0;
  z-index: 40;
  overflow-y: auto;
  background: var(--color-fondo);
}

.vista__cabeza {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: calc(env(safe-area-inset-top, 0px) + 0.75rem) 1rem 0.75rem;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  border-bottom: 1px solid rgba(217, 185, 126, 0.4);
}

.volver {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(217, 185, 126, 0.5);
  background: transparent;
  color: var(--aglaia-dorado);
  font-size: 1.2rem;
  cursor: pointer;
}

h2 {
  font-family: var(--fuente-titulos);
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1;
}

.vista__cabeza .sub {
  font-size: 0.78rem;
  color: var(--aglaia-dorado);
}

.vista__cuerpo {
  display: grid;
  gap: 0.9rem;
  padding: 1rem 0 2rem;
}

.filtros {
  display: grid;
  gap: 0.75rem;
}

input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  min-height: 44px;
  padding: 0 0.85rem;
  border: 1px solid var(--color-borde);
  border-radius: 12px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

.chips {
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.chips button {
  flex: none;
  min-height: 36px;
  padding: 0 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.chips button.activo {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
}

.rango {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.rango label {
  display: grid;
  gap: 0.25rem;
}

.rango span {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-texto-suave);
}

.limpiar {
  justify-self: start;
  border: none;
  background: none;
  color: var(--color-primario-suave);
  font-weight: 600;
  font-size: 0.85rem;
  text-decoration: underline;
  min-height: 36px;
  cursor: pointer;
}

.resumen dl {
  margin: 0.75rem 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.resumen dl > div {
  padding: 0.6rem 0.7rem;
  border-radius: 12px;
  background: var(--color-fondo);
}

dt {
  font-size: 0.72rem;
  color: var(--color-texto-suave);
}

dd {
  margin: 0.1rem 0 0;
  font-weight: 800;
  font-size: 0.95rem;
}

dd.c-venta {
  color: var(--tipo-venta);
}
dd.c-tarjeta {
  color: var(--tipo-tarjeta);
}
dd.c-efectivo {
  color: var(--tipo-efectivo);
}
dd.c-pago {
  color: var(--tipo-pago);
}
dd.c-pendiente {
  color: var(--tipo-pendiente);
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}

.vacio {
  text-align: center;
  color: var(--color-texto-suave);
  font-size: 0.9rem;
  padding: 1rem 0;
}
</style>
