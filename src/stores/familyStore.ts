import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Person, PersonFormData, SpouseRelationship } from '../types'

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

    // Current spouse: the one active relationship (no divorceDate)
    const currentSpouseRel = computed<SpouseRelationship | undefined>(() =>
      (focusPerson.value?.spouses ?? []).find(s => !s.divorceDate),
    )

    const currentSpouse = computed<Person | undefined>(() =>
      currentSpouseRel.value
        ? people.value.find(p => p.id === currentSpouseRel.value!.personId)
        : undefined,
    )

    // Former spouses: all relationships with a divorceDate
    const formerSpouseRels = computed<SpouseRelationship[]>(() =>
      (focusPerson.value?.spouses ?? []).filter(s => !!s.divorceDate),
    )

    const formerSpouses = computed<Array<{ person: Person; rel: SpouseRelationship }>>(() =>
      formerSpouseRels.value
        .map(rel => ({ person: people.value.find(p => p.id === rel.personId), rel }))
        .filter((s): s is { person: Person; rel: SpouseRelationship } => !!s.person),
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
      const { parentIds, stepParentIds, siblingIds, spouses, ...rest } = data
      people.value.push({
        ...rest,
        parentIds: parentIds ?? [],
        stepParentIds: stepParentIds ?? [],
        spouses: spouses ?? [],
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
          spouses: (p.spouses ?? []).filter(s => s.personId !== id),
        }))
      if (focusPersonId.value === id) {
        focusPersonId.value = people.value[0]?.id ?? null
      }
    }

    function setFocus(id: string): void {
      focusPersonId.value = id
    }

    // ── Spouse actions ─────────────────────────────────────────────────────

    function addSpouse(personId: string, spouseId: string, marriageDate?: string): void {
      const person = people.value.find(p => p.id === personId)
      const spouse = people.value.find(p => p.id === spouseId)
      if (!person || !spouse) return

      const personSpouses = person.spouses ?? []
      const spouseSpouses = spouse.spouses ?? []

      // Don't add if already an active relationship between them
      if (personSpouses.some(s => s.personId === spouseId && !s.divorceDate)) return

      const rel: SpouseRelationship = { personId: spouseId, marriageDate }
      const reverseRel: SpouseRelationship = { personId: personId, marriageDate }

      updatePerson(personId, { spouses: [...personSpouses, rel] })
      updatePerson(spouseId, { spouses: [...spouseSpouses, reverseRel] })
    }

    function recordDivorce(personId: string, spouseId: string, divorceDate?: string): void {
      const date = divorceDate || new Date().getFullYear().toString()

      const person = people.value.find(p => p.id === personId)
      const spouse = people.value.find(p => p.id === spouseId)
      if (!person || !spouse) return

      updatePerson(personId, {
        spouses: (person.spouses ?? []).map(s =>
          s.personId === spouseId && !s.divorceDate ? { ...s, divorceDate: date } : s,
        ),
      })
      updatePerson(spouseId, {
        spouses: (spouse.spouses ?? []).map(s =>
          s.personId === personId && !s.divorceDate ? { ...s, divorceDate: date } : s,
        ),
      })
    }

    function updateSpouseRelationship(
      personId: string,
      spouseId: string,
      updates: Partial<Pick<SpouseRelationship, 'marriageDate' | 'divorceDate'>>,
    ): void {
      const person = people.value.find(p => p.id === personId)
      const spouse = people.value.find(p => p.id === spouseId)
      if (!person || !spouse) return

      // Update on both sides — find the most recent relationship between them
      const applyUpdate = (spouses: SpouseRelationship[], otherId: string) => {
        const lastIdx = [...spouses].map((s, i) => ({ s, i }))
          .filter(({ s }) => s.personId === otherId)
          .at(-1)?.i
        if (lastIdx === undefined) return spouses
        return spouses.map((s, i) => i === lastIdx ? { ...s, ...updates } : s)
      }

      updatePerson(personId, { spouses: applyUpdate(person.spouses ?? [], spouseId) })
      updatePerson(spouseId, { spouses: applyUpdate(spouse.spouses ?? [], personId) })
    }

    function removeSpouseRelationship(personId: string, spouseId: string): void {
      const person = people.value.find(p => p.id === personId)
      const spouse = people.value.find(p => p.id === spouseId)
      if (person) updatePerson(personId, { spouses: (person.spouses ?? []).filter(s => s.personId !== spouseId) })
      if (spouse) updatePerson(spouseId, { spouses: (spouse.spouses ?? []).filter(s => s.personId !== personId) })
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
      currentSpouse,
      currentSpouseRel,
      formerSpouses,
      siblings,
      addPerson,
      updatePerson,
      deletePerson,
      setFocus,
      addSpouse,
      recordDivorce,
      updateSpouseRelationship,
      removeSpouseRelationship,
      addParent,
      removeParent,
      addStepParent,
      removeStepParent,
      addSibling,
      removeSibling,
    }
  },
  {
    persist: {
      afterHydrate: (ctx) => {
        ctx.store.$patch({
          people: (ctx.store.people as any[]).map((p: any) => ({
            parentIds: [],
            stepParentIds: [],
            spouses: [],
            siblingIds: [],
            ...p,
          })),
        })
      },
    },
  },
)
