<script setup lang="ts">
import { config } from '../config'
import logoUrl from '../assets/logo.svg'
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
  padding: 1rem 0;
}

.header__fila {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.header__logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

.header__marca {
  font-size: 1.8rem;
  letter-spacing: 0.2em;
  line-height: 1;
}

.header__titulo {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: var(--color-acento);
  letter-spacing: 0.05em;
}
</style>
