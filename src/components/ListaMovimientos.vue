<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { esLocal, type MovimientoVista, type TipoMovimiento } from '../types'
import { infoTipos } from '../lib/tipos'
import { dinero } from '../lib/formato'
import { fechaLarga, hoy, parseFecha, sumarDias } from '../lib/fechas'
import IconoTipo from './IconoTipo.vue'

const props = defineProps<{ movimientos: MovimientoVista[] }>()
const emit = defineEmits<{ editar: [m: MovimientoVista] }>()

type Filtro = 'todos' | TipoMovimiento
const filtro = ref<Filtro>('todos')
const diaElegido = ref<string | null>(null)
// Movimiento del sitio cuyo aviso de "pídemelo por el chat" está abierto.
const ayudaAbierta = ref<string | null>(null)

const opciones: { valor: Filtro; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'venta', texto: infoTipos.venta.corta },
  { valor: 'inversion_tarjeta', texto: infoTipos.inversion_tarjeta.corta },
  { valor: 'inversion_efectivo', texto: infoTipos.inversion_efectivo.corta },
  { valor: 'pago_tarjeta', texto: infoTipos.pago_tarjeta.corta },
]

function aTexto(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const fmtSemana = new Intl.DateTimeFormat('es-CR', { weekday: 'short' })
const fmtMes = new Intl.DateTimeFormat('es-CR', { month: 'long', year: 'numeric' })
const hoyTxt = aTexto(hoy())
const ayerTxt = aTexto(sumarDias(hoy(), -1))

const conMovimiento = computed(() => new Set(props.movimientos.map((m) => m.fecha)))

// Tira de días: las últimas tres semanas hasta hoy.
const dias = computed(() =>
  Array.from({ length: 21 }, (_, i) => {
    const d = sumarDias(hoy(), i - 20)
    const texto = aTexto(d)
    return {
      texto,
      semana: fmtSemana.format(d).replace('.', ''),
      numero: d.getDate(),
      hay: conMovimiento.value.has(texto),
    }
  }),
)

const mesVisible = computed(() => {
  const ref = diaElegido.value ? parseFecha(diaElegido.value) : hoy()
  const t = fmtMes.format(ref)
  return t.charAt(0).toUpperCase() + t.slice(1)
})

const tira = ref<HTMLElement | null>(null)
onMounted(async () => {
  await nextTick()
  if (tira.value) tira.value.scrollLeft = tira.value.scrollWidth
})

function elegirDia(texto: string) {
  diaElegido.value = diaElegido.value === texto ? null : texto
}

const visibles = computed(() =>
  props.movimientos
    .filter((m) => filtro.value === 'todos' || m.tipo === filtro.value)
    .filter((m) => !diaElegido.value || m.fecha === diaElegido.value),
)

// Agrupados por fecha, con el neto del día.
const grupos = computed(() => {
  const mapa = new Map<string, MovimientoVista[]>()
  for (const m of visibles.value) {
    const lista = mapa.get(m.fecha) ?? []
    lista.push(m)
    mapa.set(m.fecha, lista)
  }
  return [...mapa.entries()].map(([fecha, movs]) => ({
    fecha,
    titulo: fecha === hoyTxt ? 'Hoy' : fecha === ayerTxt ? 'Ayer' : fechaLarga(parseFecha(fecha)),
    ventas: movs.filter((m) => m.tipo === 'venta').reduce((t, m) => t + m.monto, 0),
    movs,
  }))
})
</script>

<template>
  <section class="tarjeta lista">
    <div class="lista__encabezado">
      <div>
        <h2 class="titulo-seccion">Movimientos</h2>
        <p class="subtitulo">{{ mesVisible }}</p>
      </div>
      <button v-if="diaElegido" type="button" class="ver-todo" @click="diaElegido = null">Ver todos los días</button>
    </div>

    <div ref="tira" class="dias" aria-label="Elegir día">
      <button
        v-for="d in dias"
        :key="d.texto"
        type="button"
        class="dia"
        :class="{ 'dia--activo': diaElegido === d.texto, 'dia--hoy': d.texto === hoyTxt }"
        :aria-pressed="diaElegido === d.texto"
        @click="elegirDia(d.texto)"
      >
        <span class="dia__semana">{{ d.semana }}</span>
        <span class="dia__num">{{ d.numero }}</span>
        <span class="dia__punto" :class="{ visible: d.hay }"></span>
      </button>
    </div>

    <div class="filtros" role="group" aria-label="Filtrar por tipo">
      <button
        v-for="op in opciones"
        :key="op.valor"
        type="button"
        :aria-pressed="filtro === op.valor"
        :class="{ activo: filtro === op.valor }"
        @click="filtro = op.valor"
      >
        {{ op.texto }}
      </button>
    </div>

    <p v-if="grupos.length === 0" class="vacio">
      {{ diaElegido ? 'No hay movimientos ese día.' : 'Todavía no hay movimientos aquí.' }}
    </p>

    <div v-for="g in grupos" :key="g.fecha" class="grupo">
      <div class="grupo__titulo">
        <span>{{ g.titulo }}</span>
        <span v-if="g.ventas > 0" class="grupo__ventas num">+{{ dinero(g.ventas) }} en ventas</span>
      </div>
      <ul>
        <li v-for="m in g.movs" :key="m.id" class="mov" :class="{ 'mov--local': esLocal(m) }">
          <IconoTipo :tipo="m.tipo" />
          <div class="mov__info">
            <p class="mov__descripcion">{{ m.descripcion }}</p>
            <p class="mov__meta">{{ infoTipos[m.tipo].etiqueta }}</p>
            <p v-if="esLocal(m)" class="mov__local">
              <span class="insignia">Solo en este teléfono</span>
              <button type="button" class="mini mini--editar" @click="emit('editar', m)">Editar</button>
            </p>
            <p v-else-if="ayudaAbierta === m.id" class="mov__ayuda">
              Este ya está guardado en el sitio. Para corregirlo o borrarlo, pídemelo por el chat.
            </p>
          </div>
          <div class="mov__lado">
            <p class="mov__monto num" :class="`mov__monto--${infoTipos[m.tipo].clase}`">
              {{ infoTipos[m.tipo].signo }}{{ dinero(m.monto) }}
            </p>
            <button
              v-if="!esLocal(m)"
              type="button"
              class="corregir"
              :aria-expanded="ayudaAbierta === m.id"
              :aria-label="`Corregir ${m.descripcion}`"
              @click="ayudaAbierta = ayudaAbierta === m.id ? null : m.id"
            >
              Corregir
            </button>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.lista {
  display: grid;
  gap: 0.9rem;
}

.lista__encabezado {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}

.ver-todo {
  border: none;
  background: var(--color-fondo);
  color: var(--color-primario);
  font-weight: 700;
  font-size: 0.78rem;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  cursor: pointer;
}

.dias {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  margin: 0 -1.25rem;
  padding: 0.2rem 1.25rem;
}

.dias::-webkit-scrollbar {
  display: none;
}

.dia {
  flex: none;
  scroll-snap-align: end;
  width: 48px;
  min-height: 66px;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.1rem;
  border: 1px solid var(--color-borde);
  border-radius: 16px;
  background: var(--color-superficie);
  cursor: pointer;
}

.dia--hoy {
  border-color: var(--color-primario-suave);
}

.dia--activo {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-dorado);
  color: var(--aglaia-crema);
  border-radius: 24px 24px 14px 14px;
  box-shadow: 0 8px 16px rgba(42, 24, 32, 0.25);
}

.dia__semana {
  font-size: 0.66rem;
  text-transform: capitalize;
  color: var(--color-texto-suave);
}

.dia--activo .dia__semana {
  color: var(--aglaia-dorado);
}

.dia__num {
  font-size: 1rem;
  font-weight: 800;
}

.dia__punto {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
}

.dia__punto.visible {
  background: var(--color-acento);
}

.filtros {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.filtros button {
  flex: none;
  font-size: 0.82rem;
  font-weight: 600;
  min-height: 38px;
  padding: 0 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
  color: var(--color-texto);
  cursor: pointer;
}

.filtros button.activo {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
}

.vacio {
  color: var(--color-texto-suave);
  font-size: 0.9rem;
  text-align: center;
  padding: 1.5rem 0;
}

.grupo__titulo {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-texto-suave);
  margin-bottom: 0.35rem;
}

.grupo__ventas {
  color: var(--tipo-venta);
  font-weight: 600;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}

.mov {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem;
  border-radius: var(--radio-chico);
  background: var(--color-fondo);
}

.mov--local {
  background: var(--color-acento-suave);
  box-shadow: inset 0 0 0 1px rgba(233, 183, 124, 0.7);
}

.mov__info {
  flex: 1;
}

.mov__descripcion {
  font-weight: 600;
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}

.mov__meta {
  font-size: 0.74rem;
  color: var(--color-texto-suave);
}

.mov__local {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.3rem;
}

.insignia {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: #fff;
  color: #9a6526;
}

.mini {
  font-size: 0.72rem;
  font-weight: 600;
  min-height: 30px;
  padding: 0 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: #fff;
  cursor: pointer;
}

.mini--editar {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  padding: 0 0.9rem;
}

.mov__ayuda {
  margin-top: 0.3rem;
  font-size: 0.74rem;
  color: var(--color-texto-suave);
  background: var(--color-superficie);
  border-radius: 10px;
  padding: 0.4rem 0.55rem;
}

.mov__lado {
  display: grid;
  justify-items: end;
  gap: 0.2rem;
}

.corregir {
  border: none;
  background: none;
  padding: 0.2rem 0;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-texto-suave);
  text-decoration: underline;
  cursor: pointer;
}

.mov__monto {
  font-weight: 800;
  font-size: 0.92rem;
  white-space: nowrap;
}

.mov__monto--venta {
  color: var(--tipo-venta);
}
.mov__monto--tarjeta {
  color: var(--tipo-tarjeta);
}
.mov__monto--efectivo {
  color: var(--tipo-efectivo);
}
.mov__monto--pago {
  color: var(--tipo-pago);
}
</style>
