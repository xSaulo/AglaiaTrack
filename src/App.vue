<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
</script>

<template>
  <AppHeader />
  <main class="contenedor principal">
    <section class="tarjeta">
      <h2>En preparación</h2>
      <p>Aquí vas a ver los ingresos, gastos y ganancias de AGLAIA.</p>
    </section>
  </main>
</template>

<style scoped>
.principal {
  padding: 2rem 0;
}

h2 {
  font-size: 1.6rem;
  color: var(--color-primario);
  margin-bottom: 0.5rem;
}

p {
  margin: 0;
  color: var(--color-texto-suave);
}
</style>
