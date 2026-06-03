<script setup lang="ts">
import { ref } from 'vue'
import type { Person, PersonFormData } from '../../types'

const props = defineProps<{
  initial?: Partial<Person>
  submitLabel?: string
}>()

const emit = defineEmits<{
  submit: [data: PersonFormData]
  cancel: []
}>()

const name     = ref(props.initial?.name ?? '')
const birthYear = ref<number | ''>(props.initial?.birthYear ?? '')
const deathYear = ref<number | ''>(props.initial?.deathYear ?? '')
const bio      = ref(props.initial?.bio ?? '')
const error    = ref('')

function handleSubmit() {
  if (!name.value.trim()) { error.value = 'Name is required.'; return }
  error.value = ''
  emit('submit', {
    name: name.value.trim(),
    birthYear: birthYear.value !== '' ? Number(birthYear.value) : undefined,
    deathYear: deathYear.value !== '' ? Number(deathYear.value) : undefined,
    bio: bio.value.trim() || undefined,
    parentIds: props.initial?.parentIds ?? [],
    stepParentIds: props.initial?.stepParentIds ?? [],
    spouses: props.initial?.spouses ?? [],
    siblingIds: props.initial?.siblingIds ?? [],
  })
}
</script>

<template>
  <form class="person-form" @submit.prevent="handleSubmit">
    <p v-if="error" class="form-error">{{ error }}</p>

    <div class="form-field">
      <label for="pf-name">Name *</label>
      <input id="pf-name" v-model="name" type="text" placeholder="Full name" required />
    </div>

    <div class="form-row">
      <div class="form-field">
        <label for="pf-birth">Birth year</label>
        <input id="pf-birth" v-model="birthYear" type="number" placeholder="e.g. 1952" min="1" max="2100" />
      </div>
      <div class="form-field">
        <label for="pf-death">Death year</label>
        <input id="pf-death" v-model="deathYear" type="number" placeholder="Leave blank if living" min="1" max="2100" />
      </div>
    </div>

    <div class="form-field">
      <label for="pf-bio">Short bio</label>
      <textarea id="pf-bio" v-model="bio" placeholder="A few notes about this person (optional)" />
    </div>

    <div class="form-actions">
      <button type="submit" class="btn-primary">{{ submitLabel ?? 'Save' }}</button>
      <button type="button" class="btn-secondary" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>

<style scoped>
.person-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 480px;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-row .form-field { flex: 1; }

.form-actions {
  display: flex;
  gap: 0.5rem;
  padding-top: 0.5rem;
}

.form-error {
  color: var(--red);
  font-size: 0.875rem;
  margin: 0;
}
</style>
