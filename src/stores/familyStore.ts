import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Person, PersonFormData } from '../types'

export const useFamilyStore = defineStore(
  'family',
  () => {
    const people = ref<Person[]>([])
    const focusPersonId = ref<string | null>(null)

    // ── Focus person ───────────────────────────────────────────────────────
    const focusPerson = computed<Person | undefined>(() =>
      people.value.find(p => p.id === focusPersonId.value),
    )

    // ── Derived family relationships ───────────────────────────────────────
    const parents = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => focusPerson.value!.parentIds.includes(p.id))
        : [],
    )

    const children = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => p.parentIds.includes(focusPerson.value!.id))
        : [],
    )

    const spouse = computed<Person | undefined>(() =>
      focusPerson.value?.spouseId
        ? people.value.find(p => p.id === focusPerson.value!.spouseId)
        : undefined,
    )

    // ── Actions ────────────────────────────────────────────────────────────
    function addPerson(data: PersonFormData): string {
      const id = crypto.randomUUID()
      people.value.push({ ...data, id })
      if (focusPersonId.value === null) focusPersonId.value = id
      return id
    }

    function updatePerson(id: string, updates: Partial<PersonFormData>): void {
      const idx = people.value.findIndex(p => p.id === id)
      if (idx !== -1) people.value[idx] = { ...people.value[idx], ...updates }
    }

    function deletePerson(id: string): void {
      // Remove from parents lists and clear spouse references
      people.value = people.value
        .filter(p => p.id !== id)
        .map(p => ({
          ...p,
          parentIds: p.parentIds.filter(pid => pid !== id),
          spouseId: p.spouseId === id ? undefined : p.spouseId,
        }))

      if (focusPersonId.value === id) {
        focusPersonId.value = people.value[0]?.id ?? null
      }
    }

    function setFocus(id: string): void {
      focusPersonId.value = id
    }

    function setSpouse(personId: string, spouseId: string): void {
      // Clear existing spouse links for both
      const existing = people.value.find(p => p.id === personId)
      if (existing?.spouseId) {
        updatePerson(existing.spouseId, { spouseId: undefined })
      }
      updatePerson(personId, { spouseId })
      updatePerson(spouseId, { spouseId: personId })
    }

    function removeSpouse(personId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (person?.spouseId) {
        updatePerson(person.spouseId, { spouseId: undefined })
        updatePerson(personId, { spouseId: undefined })
      }
    }

    function addParent(personId: string, parentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person || person.parentIds.includes(parentId) || person.parentIds.length >= 2) return
      updatePerson(personId, { parentIds: [...person.parentIds, parentId] })
    }

    function removeParent(personId: string, parentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person) return
      updatePerson(personId, { parentIds: person.parentIds.filter(id => id !== parentId) })
    }

    return {
      people,
      focusPersonId,
      focusPerson,
      parents,
      children,
      spouse,
      addPerson,
      updatePerson,
      deletePerson,
      setFocus,
      setSpouse,
      removeSpouse,
      addParent,
      removeParent,
    }
  },
  { persist: true },
)
