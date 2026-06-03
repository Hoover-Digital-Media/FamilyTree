<script setup lang="ts">
import FocusView from '../components/FocusView/FocusView.vue'
import { useFamilyStore } from '../stores/familyStore'
import { storeToRefs } from 'pinia'

const store = useFamilyStore()
const { people, focusPerson } = storeToRefs(store)
</script>

<template>
  <div class="home-view">
    <div class="home-view__header">
      <div>
        <h1 class="home-title">Family Tree</h1>
        <p v-if="people.length > 0" class="text-muted text-sm">
          {{ people.length }} {{ people.length === 1 ? 'person' : 'people' }} recorded
          <template v-if="focusPerson"> · Viewing <strong>{{ focusPerson.name }}</strong></template>
        </p>
      </div>
      <div v-if="people.length > 0" class="home-view__person-list">
        <label class="text-sm text-muted">Jump to:</label>
        <select :value="store.focusPersonId ?? ''" @change="e => store.setFocus((e.target as HTMLSelectElement).value)">
          <option v-for="p in people" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
    </div>
    <FocusView />
  </div>
</template>

<style scoped>
.home-view__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2rem;
}

.home-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.25rem; }

.home-view__person-list {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.home-view__person-list select { width: auto; min-width: 160px; }
</style>
