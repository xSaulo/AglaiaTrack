<script setup lang="ts">
import type { CicloTarjeta } from '../lib/tarjeta'
import { dinero } from '../lib/formato'
import { fechaCorta, fechaLarga } from '../lib/fechas'
import { config } from '../config'

defineProps<{ ciclo: CicloTarjeta }>()

function textoDias(dias: number): string {
  if (dias === 0) return 'hoy'
  if (dias === 1) return 'mañana'
  if (dias < 0) return `hace ${Math.abs(dias)} días`
  return `en ${dias} días`
}
</script>

<template>
  <section class="tarjeta credito">
    <header class="credito__encabezado">
      <h2>Tarjeta {{ config.tarjeta.nombre }}</h2>
      <span class="credito__regla">Corte el {{ config.tarjeta.diaCorte }} · pago el {{ config.tarjeta.diaPago }}</span>
    </header>

    <div v-if="ciclo.estado" class="bloque" :class="{ 'bloque--alerta': ciclo.estado.vencido && ciclo.estado.pendiente > 0 }">
      <p class="bloque__titulo">
        <template v-if="ciclo.estado.pendiente === 0">Estado de cuenta pagado</template>
        <template v-else-if="ciclo.estado.vencido">Pago vencido</template>
        <template v-else>Próximo pago</template>
      </p>
      <p class="bloque__monto">{{ dinero(ciclo.estado.pendiente) }}</p>
      <p class="bloque__detalle">
        Vence el {{ fechaLarga(ciclo.estado.pago) }} ({{ textoDias(ciclo.estado.diasParaPago) }})
      </p>
      <p class="bloque__detalle">
        Compras del {{ fechaCorta(ciclo.estado.inicio) }} al {{ fechaCorta(ciclo.estado.corte) }}:
        {{ dinero(ciclo.estado.cargos) }}<template v-if="ciclo.estado.pagado > 0">
          · pagado {{ dinero(ciclo.estado.pagado) }}</template>
      </p>
    </div>

    <div class="bloque bloque--suave">
      <p class="bloque__titulo">Corte en curso</p>
      <p class="bloque__monto">{{ dinero(ciclo.abierto.cargos) }}</p>
      <p class="bloque__detalle">
        Compras del {{ fechaCorta(ciclo.abierto.inicio) }} al {{ fechaCorta(ciclo.abierto.corte) }} · cierra
        {{ textoDias(ciclo.abierto.diasParaCorte) }}
      </p>
      <p class="bloque__detalle">Se paga el {{ fechaLarga(ciclo.abierto.pago) }}</p>
    </div>
  </section>
</template>

<style scoped>
.credito {
  display: grid;
  gap: 0.75rem;
  padding: 1.25rem;
}

.credito__encabezado {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
}

h2 {
  font-size: 1.5rem;
  color: var(--color-primario);
}

.credito__regla {
  font-size: 0.8rem;
  color: var(--color-texto-suave);
}

.bloque {
  border-radius: calc(var(--radio) - 4px);
  padding: 0.9rem 1rem;
  background: var(--color-fondo);
  border: 1px solid var(--color-borde);
}

.bloque--suave {
  background: transparent;
}

.bloque--alerta {
  border-color: var(--color-negativo);
  background: #fdecee;
}

.bloque__titulo {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-texto-suave);
}

.bloque--alerta .bloque__titulo {
  color: var(--color-negativo);
}

.bloque__monto {
  margin: 0.25rem 0;
  font-size: 1.4rem;
  font-weight: 700;
}

.bloque__detalle {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-texto-suave);
}
</style>
