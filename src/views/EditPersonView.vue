<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFamilyStore } from '../stores/familyStore'
import PersonForm from '../components/PersonForm/PersonForm.vue'
import type { PersonFormData } from '../types'

const route = useRoute()
const router = useRouter()
const store = useFamilyStore()

const id = route.params.id as string
const person = computed(() => store.people.find(p => p.id === id))

function handleSubmit(data: PersonFormData) {
  store.updatePerson(id, data)
  router.push({ name: 'person', params: { id } })
}
</script>

<template>
  <div class="edit-view">
    <template v-if="person">
      <h1 class="page-title">Edit {{ person.name }}</h1>
      <PersonForm
        :initial="person"
        submit-label="Save Changes"
        @submit="handleSubmit"
        @cancel="router.back()"
      />
    </template>
    <p v-else class="text-muted">Person not found.</p>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.5rem; margin-bottom: 1.5rem; }
</style>
