<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app">
    <header class="app-header">
      <div class="app-header__inner">
        <RouterLink to="/" class="app-logo">FamilyTree</RouterLink>
        <nav class="app-nav">
          <RouterLink to="/" class="nav-link">Tree</RouterLink>
          <RouterLink to="/add" class="nav-link nav-link--primary">+ Add Person</RouterLink>
        </nav>
      </div>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>
