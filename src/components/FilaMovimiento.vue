<script setup lang="ts">
import { computed, ref } from 'vue'
import { esLocal, type MovimientoVista } from '../types'
import { infoTipos } from '../lib/tipos'
import { dinero } from '../lib/formato'
import { fechaLarga, parseFecha } from '../lib/fechas'
import { conectado } from '../lib/almacen'
import IconoTipo from './IconoTipo.vue'

const props = defineProps<{ m: MovimientoVista; mostrarFecha?: boolean }>()
const emit = defineEmits<{ editar: [m: MovimientoVista]; pagar: [m: MovimientoVista] }>()

const local = computed(() => esLocal(props.m))
const editable = computed(() => local.value || conectado.value)
const ayuda = ref(false)
const signo = computed(() => (props.m.tipo === 'ajuste' ? (props.m.monto > 0 ? '+' : '') : infoTipos[props.m.tipo].signo))
</script>

<template>
  <li class="mov" :class="{ 'mov--local': local, 'mov--pendiente': m.tipo === 'pendiente' }">
    <IconoTipo :tipo="m.tipo" />
    <div class="mov__info">
      <p class="mov__descripcion">{{ m.descripcion }}</p>
      <p class="mov__meta">
        {{ infoTipos[m.tipo].etiqueta }}<template v-if="mostrarFecha"> · {{ fechaLarga(parseFecha(m.fecha)) }}</template>
        <template v-if="m.editado"> · editado</template>
      </p>
      <p class="mov__acciones">
        <span v-if="local" class="insignia">Solo en este teléfono</span>
        <button v-if="m.tipo === 'pendiente'" type="button" class="mini mini--pagar" @click="emit('pagar', m)">Ya pagó</button>
        <button v-if="editable" type="button" class="mini mini--editar" @click="emit('editar', m)">Editar</button>
        <button v-else type="button" class="mini" :aria-expanded="ayuda" @click="ayuda = !ayuda">Corregir</button>
      </p>
      <p v-if="ayuda && !editable" class="mov__ayuda">
        Este ya está en el sitio. Para editarlo aquí, conecta tu llave en Conexión con GitHub, o pídemelo por el chat.
      </p>
    </div>
    <p class="mov__monto num" :class="`mov__monto--${infoTipos[m.tipo].clase}`">
      {{ signo }}{{ dinero(m.monto) }}
    </p>
  </li>
</template>

<style scoped>
.mov {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.65rem;
  border-radius: var(--radio-chico);
  background: var(--color-fondo);
}

.mov--local {
  background: var(--color-acento-suave);
  box-shadow: inset 0 0 0 1px rgba(217, 185, 126, 0.7);
}

.mov--pendiente {
  background: var(--tipo-pendiente-fondo);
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

.mov__acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.35rem;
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
  font-size: 0.74rem;
  font-weight: 600;
  min-height: 32px;
  padding: 0 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
  cursor: pointer;
}

.mini--editar {
  background: var(--aglaia-ciruela);
  border-color: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
}

.mini--pagar {
  background: var(--tipo-venta);
  border-color: var(--tipo-venta);
  color: #fff;
}

.mov__ayuda {
  margin-top: 0.35rem;
  font-size: 0.74rem;
  color: var(--color-texto-suave);
  background: var(--color-superficie);
  border-radius: 10px;
  padding: 0.4rem 0.55rem;
}

.mov__monto {
  font-weight: 800;
  font-size: 0.92rem;
  white-space: nowrap;
  padding-top: 0.1rem;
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
.mov__monto--ajuste {
  color: var(--tipo-ajuste);
}
.mov__monto--pendiente {
  color: var(--tipo-pendiente);
}
</style>
