<script setup lang="ts">
import type { TipoMovimiento } from '../types'

withDefaults(defineProps<{ tipo: TipoMovimiento; tamano?: number }>(), { tamano: 40 })
</script>

<template>
  <span class="icono" :class="`icono--${tipo}`" :style="{ width: `${tamano}px`, height: `${tamano}px` }" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <template v-if="tipo === 'venta'">
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
        <path d="M10 13.5l1.5 1.5 3-3" />
      </template>
      <template v-else-if="tipo === 'inversion_tarjeta'">
        <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
        <path d="M3 10h18" />
        <path d="M7 15h3" />
      </template>
      <template v-else-if="tipo === 'inversion_efectivo'">
        <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
        <circle cx="12" cy="12" r="2.6" />
        <path d="M6 9.5v5M18 9.5v5" />
      </template>
      <template v-else-if="tipo === 'pago_tarjeta'">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
      </template>
      <template v-else-if="tipo === 'pendiente'">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </template>
      <template v-else>
        <path d="M4 8h10M18 8h2M4 16h2M10 16h10" />
        <circle cx="16" cy="8" r="2" />
        <circle cx="8" cy="16" r="2" />
      </template>
    </svg>
  </span>
</template>

<style scoped>
.icono {
  display: inline-grid;
  place-items: center;
  flex: none;
  border-radius: 12px;
}

.icono svg {
  width: 56%;
  height: 56%;
}

.icono--venta {
  color: var(--tipo-venta);
  background: var(--tipo-venta-fondo);
}
.icono--inversion_tarjeta {
  color: var(--tipo-tarjeta);
  background: var(--tipo-tarjeta-fondo);
}
.icono--inversion_efectivo {
  color: var(--tipo-efectivo);
  background: var(--tipo-efectivo-fondo);
}
.icono--ajuste {
  color: var(--tipo-ajuste);
  background: var(--tipo-ajuste-fondo);
}
.icono--pendiente {
  color: var(--tipo-pendiente);
  background: var(--tipo-pendiente-fondo);
}
.icono--pago_tarjeta {
  color: var(--tipo-pago);
  background: var(--tipo-pago-fondo);
}
</style>
