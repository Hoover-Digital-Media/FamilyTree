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
    // All accessors use ?? [] so data persisted before these fields existed never throws

    const parents = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => (focusPerson.value!.parentIds ?? []).includes(p.id))
        : [],
    )

    const stepParents = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => (focusPerson.value!.stepParentIds ?? []).includes(p.id))
        : [],
    )

    const children = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => (p.parentIds ?? []).includes(focusPerson.value!.id))
        : [],
    )

    const stepChildren = computed<Person[]>(() =>
      focusPerson.value
        ? people.value.filter(p => (p.stepParentIds ?? []).includes(focusPerson.value!.id))
        : [],
    )

    const spouse = computed<Person | undefined>(() =>
      focusPerson.value?.spouseId
        ? people.value.find(p => p.id === focusPerson.value!.spouseId)
        : undefined,
    )

    const siblings = computed<Person[]>(() => {
      if (!focusPerson.value) return []
      const focusParentIds = focusPerson.value.parentIds ?? []
      const explicit = focusPerson.value.siblingIds ?? []
      const derivedIds = people.value
        .filter(p =>
          p.id !== focusPerson.value!.id &&
          (p.parentIds ?? []).some(pid => focusParentIds.includes(pid)),
        )
        .map(p => p.id)
      const allIds = [...new Set([...explicit, ...derivedIds])]
      return people.value.filter(p => allIds.includes(p.id))
    })

    // ── Actions ────────────────────────────────────────────────────────────
    function addPerson(data: PersonFormData): string {
      const id = crypto.randomUUID()
      const { parentIds, stepParentIds, siblingIds, ...rest } = data
      people.value.push({
        ...rest,
        parentIds: parentIds ?? [],
        stepParentIds: stepParentIds ?? [],
        siblingIds: siblingIds ?? [],
        id,
      })
      if (focusPersonId.value === null) focusPersonId.value = id
      return id
    }

    function updatePerson(id: string, updates: Partial<PersonFormData>): void {
      const idx = people.value.findIndex(p => p.id === id)
      if (idx !== -1) people.value[idx] = { ...people.value[idx], ...updates }
    }

    function deletePerson(id: string): void {
      people.value = people.value
        .filter(p => p.id !== id)
        .map(p => ({
          ...p,
          parentIds: (p.parentIds ?? []).filter(pid => pid !== id),
          stepParentIds: (p.stepParentIds ?? []).filter(pid => pid !== id),
          siblingIds: (p.siblingIds ?? []).filter(sid => sid !== id),
          spouseId: p.spouseId === id ? undefined : p.spouseId,
        }))
      if (focusPersonId.value === id) {
        focusPersonId.value = people.value[0]?.id ?? null
      }
    }

    function setFocus(id: string): void {
      focusPersonId.value = id
    }

    // ── Spouse ─────────────────────────────────────────────────────────────
    function setSpouse(personId: string, spouseId: string): void {
      const existing = people.value.find(p => p.id === personId)
      if (existing?.spouseId) updatePerson(existing.spouseId, { spouseId: undefined })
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

    // ── Biological parents ─────────────────────────────────────────────────
    function addParent(personId: string, parentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person) return
      const ids = person.parentIds ?? []
      if (ids.includes(parentId) || ids.length >= 2) return
      updatePerson(personId, { parentIds: [...ids, parentId] })
    }

    function removeParent(personId: string, parentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person) return
      updatePerson(personId, { parentIds: (person.parentIds ?? []).filter(id => id !== parentId) })
    }

    // ── Step parents ───────────────────────────────────────────────────────
    function addStepParent(personId: string, stepParentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person) return
      const ids = person.stepParentIds ?? []
      if (ids.includes(stepParentId)) return
      updatePerson(personId, { stepParentIds: [...ids, stepParentId] })
    }

    function removeStepParent(personId: string, stepParentId: string): void {
      const person = people.value.find(p => p.id === personId)
      if (!person) return
      updatePerson(personId, { stepParentIds: (person.stepParentIds ?? []).filter(id => id !== stepParentId) })
    }

    // ── Siblings ───────────────────────────────────────────────────────────
    function addSibling(personId: string, siblingId: string): void {
      const person = people.value.find(p => p.id === personId)
      const sibling = people.value.find(p => p.id === siblingId)
      if (!person || !sibling) return
      if (!(person.siblingIds ?? []).includes(siblingId))
        updatePerson(personId, { siblingIds: [...(person.siblingIds ?? []), siblingId] })
      if (!(sibling.siblingIds ?? []).includes(personId))
        updatePerson(siblingId, { siblingIds: [...(sibling.siblingIds ?? []), personId] })
    }

    function removeSibling(personId: string, siblingId: string): void {
      const person = people.value.find(p => p.id === personId)
      const sibling = people.value.find(p => p.id === siblingId)
      if (person) updatePerson(personId, { siblingIds: (person.siblingIds ?? []).filter(id => id !== siblingId) })
      if (sibling) updatePerson(siblingId, { siblingIds: (sibling.siblingIds ?? []).filter(id => id !== personId) })
    }

    return {
      people,
      focusPersonId,
      focusPerson,
      parents,
      stepParents,
      children,
      stepChildren,
      spouse,
      siblings,
      addPerson,
      updatePerson,
      deletePerson,
      setFocus,
      setSpouse,
      removeSpouse,
      addParent,
      removeParent,
      addStepParent,
      removeStepParent,
      addSibling,
      removeSibling,
    }
  },
  { persist: true },
)
