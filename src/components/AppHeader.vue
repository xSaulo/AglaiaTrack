<script setup lang="ts">
import { config } from '../config'

const logoUrl = `${import.meta.env.BASE_URL}${config.logo}`
</script>

<template>
  <header class="header">
    <div class="contenedor header__fila">
      <img :src="logoUrl" :alt="`Logo de ${config.marca}`" class="header__logo" />
      <div>
        <h1 class="header__marca">{{ config.marca }}</h1>
        <p class="header__titulo">{{ config.titulo }}</p>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: var(--color-primario);
  color: var(--color-fondo);
  border-bottom: 3px solid var(--color-acento);
  padding: 1.25rem 0;
}

.header__fila {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header__logo {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

.header__marca {
  font-size: 2rem;
  letter-spacing: 0.2em;
  line-height: 1;
}

.header__titulo {
  margin: 0.25rem 0 0;
  font-size: 0.9rem;
  color: var(--color-acento);
  letter-spacing: 0.05em;
}
</style>
