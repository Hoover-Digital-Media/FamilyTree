<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useFamilyStore } from '../stores/familyStore'
import PersonForm from '../components/PersonForm/PersonForm.vue'
import type { PersonFormData } from '../types'

const store = useFamilyStore()
const router = useRouter()

function handleSubmit(data: PersonFormData) {
  const id = store.addPerson(data)
  store.setFocus(id)
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="add-view">
    <h1 class="page-title">Add Person</h1>
    <p class="text-muted text-sm" style="margin-bottom:1.5rem">
      Add a new person to the tree. You can set up their relationships from their detail page.
    </p>
    <PersonForm submit-label="Add to Tree" @submit="handleSubmit" @cancel="router.back()" />
  </div>
</template>

<style scoped>
.page-title { font-size: 1.5rem; margin-bottom: 0.5rem; }
</style>
