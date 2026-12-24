<script setup lang="ts">
import type { Totales } from '../lib/calculos'
import { dinero } from '../lib/formato'
import { config } from '../config'

defineProps<{ totales: Totales }>()
</script>

<template>
  <section class="resumen">
    <div class="hero tarjeta">
      <p class="etiqueta">Ganancias actuales</p>
      <p class="hero__monto" :class="{ negativo: totales.gananciasActuales < 0 }">
        {{ dinero(totales.gananciasActuales) }}
      </p>
      <p class="hero__nota">Ventas menos inversión en efectivo y pagos de tarjeta</p>
    </div>

    <div class="grilla">
      <div class="dato tarjeta dato--tarjeta">
        <p class="etiqueta">Deuda tarjeta {{ config.tarjeta.nombre }}</p>
        <p class="dato__monto">{{ dinero(totales.deudaTarjeta) }}</p>
      </div>
      <div class="dato tarjeta dato--efectivo">
        <p class="etiqueta">Inversión en efectivo</p>
        <p class="dato__monto">{{ dinero(totales.inversionEfectivo) }}</p>
      </div>
      <div class="dato tarjeta dato--venta">
        <p class="etiqueta">Ventas totales</p>
        <p class="dato__monto">{{ dinero(totales.ventas) }}</p>
      </div>
      <div class="dato tarjeta">
        <p class="etiqueta">Total invertido</p>
        <p class="dato__monto">{{ dinero(totales.totalInvertido) }}</p>
      </div>
    </div>

    <div class="neto tarjeta">
      <div>
        <p class="etiqueta">Balance neto</p>
        <p class="neto__nota">Ganancias menos la deuda de la tarjeta</p>
      </div>
      <p class="neto__monto" :class="totales.balanceNeto < 0 ? 'negativo' : 'positivo'">
        {{ dinero(totales.balanceNeto) }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.resumen {
  display: grid;
  gap: 0.75rem;
}

.etiqueta {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-texto-suave);
}

.hero {
  background: linear-gradient(135deg, var(--color-primario), var(--color-primario-suave));
  border: none;
  color: var(--color-fondo);
  text-align: center;
  padding: 1.5rem 1rem;
}

.hero .etiqueta {
  color: var(--color-acento);
}

.hero__monto {
  margin: 0.35rem 0;
  font-family: var(--fuente-titulos);
  font-size: clamp(2.3rem, 11vw, 3.2rem);
  font-weight: 700;
  line-height: 1.1;
  word-break: break-word;
}

.hero__monto.negativo {
  color: #ffd6da;
}

.hero__nota {
  margin: 0;
  font-size: 0.8rem;
  opacity: 0.85;
}

.grilla {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.dato {
  padding: 1rem;
  border-left: 4px solid var(--color-borde);
}

.dato--tarjeta {
  border-left-color: var(--color-primario);
}

.dato--efectivo {
  border-left-color: var(--color-acento);
}

.dato--venta {
  border-left-color: var(--color-positivo);
}

.dato__monto {
  margin: 0.35rem 0 0;
  font-size: 1.15rem;
  font-weight: 600;
  word-break: break-word;
}

.neto {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
}

.neto__nota {
  margin: 0.2rem 0 0;
  font-size: 0.8rem;
  color: var(--color-texto-suave);
}

.neto__monto {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  text-align: right;
}

.positivo {
  color: var(--color-positivo);
}

.negativo {
  color: var(--color-negativo);
}
</style>
