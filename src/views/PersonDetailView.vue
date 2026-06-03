<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFamilyStore } from '../stores/familyStore'
import { storeToRefs } from 'pinia'
import PersonCard from '../components/PersonCard/PersonCard.vue'

const route = useRoute()
const router = useRouter()
const store = useFamilyStore()
const { people } = storeToRefs(store)

const id = route.params.id as string
const person = computed(() => people.value.find(p => p.id === id))

// Derived relationships for this specific person (not the focus person)
const bioParents = computed(() =>
  person.value ? people.value.filter(p => person.value!.parentIds.includes(p.id)) : []
)
const stepParents = computed(() =>
  person.value ? people.value.filter(p => person.value!.stepParentIds.includes(p.id)) : []
)
const bioChildren = computed(() =>
  person.value ? people.value.filter(p => p.parentIds.includes(id)) : []
)
const stepChildren = computed(() =>
  person.value ? people.value.filter(p => p.stepParentIds.includes(id)) : []
)
const spouse = computed(() =>
  person.value?.spouseId ? people.value.find(p => p.id === person.value!.spouseId) : undefined
)
const siblings = computed(() => {
  if (!person.value) return []
  const explicit = person.value.siblingIds
  const derivedIds = people.value
    .filter(p => p.id !== id && p.parentIds.some(pid => person.value!.parentIds.includes(pid)))
    .map(p => p.id)
  return people.value.filter(p => [...new Set([...explicit, ...derivedIds])].includes(p.id))
})

// Eligibility helpers
const eligibleBioParents = computed(() =>
  people.value.filter(p =>
    p.id !== id &&
    !person.value?.parentIds.includes(p.id) &&
    !person.value?.stepParentIds.includes(p.id) &&
    (person.value?.parentIds.length ?? 0) < 2
  )
)
const eligibleStepParents = computed(() =>
  people.value.filter(p =>
    p.id !== id &&
    !person.value?.stepParentIds.includes(p.id) &&
    !person.value?.parentIds.includes(p.id)
  )
)
const eligibleSpouses = computed(() =>
  people.value.filter(p => p.id !== id && p.id !== person.value?.spouseId)
)
const eligibleBioChildren = computed(() =>
  people.value.filter(p =>
    p.id !== id && !p.parentIds.includes(id) && p.parentIds.length < 2
  )
)
const eligibleStepChildren = computed(() =>
  people.value.filter(p =>
    p.id !== id && !p.stepParentIds.includes(id)
  )
)
const eligibleSiblings = computed(() => {
  const current = siblings.value.map(s => s.id)
  return people.value.filter(p => p.id !== id && !current.includes(p.id))
})

// Selected values
const selectedBioParent   = ref('')
const selectedStepParent  = ref('')
const selectedSpouse      = ref('')
const selectedBioChild    = ref('')
const selectedStepChild   = ref('')
const selectedSibling     = ref('')

function addBioParent()  { if (!selectedBioParent.value) return; store.addParent(id, selectedBioParent.value); selectedBioParent.value = '' }
function addStepParent() { if (!selectedStepParent.value) return; store.addStepParent(id, selectedStepParent.value); selectedStepParent.value = '' }
function setSpouse()     { if (!selectedSpouse.value) return; store.setSpouse(id, selectedSpouse.value); selectedSpouse.value = '' }
function addBioChild()   { if (!selectedBioChild.value) return; store.addParent(selectedBioChild.value, id); selectedBioChild.value = '' }
function addStepChild()  { if (!selectedStepChild.value) return; store.addStepParent(selectedStepChild.value, id); selectedStepChild.value = '' }
function addSibling()    { if (!selectedSibling.value) return; store.addSibling(id, selectedSibling.value); selectedSibling.value = '' }

function handleDelete() {
  if (!confirm(`Delete ${person.value?.name}? This cannot be undone.`)) return
  store.deletePerson(id)
  router.push({ name: 'home' })
}

function focusOn(pid: string) {
  store.setFocus(pid)
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="detail-view">
    <template v-if="person">
      <div class="detail-header">
        <div>
          <h1 class="detail-name">{{ person.name }}</h1>
          <p v-if="person.birthYear || person.deathYear" class="text-muted text-sm">
            {{ person.birthYear ?? '?' }}
            <template v-if="person.deathYear"> – {{ person.deathYear }}</template>
            <template v-else-if="person.birthYear"> – present</template>
          </p>
        </div>
        <div class="detail-header__actions">
          <RouterLink :to="{ name: 'edit', params: { id } }" class="btn-secondary btn-sm" style="display:inline-block">Edit</RouterLink>
          <button class="btn-secondary btn-sm" @click="focusOn(id)">View in Tree</button>
          <button class="btn-danger btn-sm" @click="handleDelete">Delete</button>
        </div>
      </div>

      <p v-if="person.bio" class="detail-bio card">{{ person.bio }}</p>

      <div class="relationships">

        <!-- Biological Parents -->
        <section class="rel-section">
          <h2 class="rel-title">Biological Parents</h2>
          <div class="rel-cards">
            <PersonCard v-for="p in bioParents" :key="p.id" :person="p" role="parent" :clickable="true" @select="focusOn" />
            <span v-if="bioParents.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleBioParents.length > 0 && bioParents.length < 2" class="rel-add">
            <select v-model="selectedBioParent">
              <option value="">Add biological parent…</option>
              <option v-for="p in eligibleBioParents" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedBioParent" @click="addBioParent">Add</button>
          </div>
          <div v-for="p in bioParents" :key="`rm-bp-${p.id}`">
            <button class="btn-ghost btn-sm" @click="store.removeParent(id, p.id)">Remove {{ p.name }}</button>
          </div>
        </section>

        <!-- Step Parents -->
        <section class="rel-section">
          <h2 class="rel-title">Step Parents</h2>
          <div class="rel-cards">
            <PersonCard v-for="p in stepParents" :key="p.id" :person="p" role="step-parent" :clickable="true" @select="focusOn" />
            <span v-if="stepParents.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleStepParents.length > 0" class="rel-add">
            <select v-model="selectedStepParent">
              <option value="">Add step parent…</option>
              <option v-for="p in eligibleStepParents" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedStepParent" @click="addStepParent">Add</button>
          </div>
          <div v-for="p in stepParents" :key="`rm-sp-${p.id}`">
            <button class="btn-ghost btn-sm" @click="store.removeStepParent(id, p.id)">Remove {{ p.name }}</button>
          </div>
        </section>

        <!-- Siblings -->
        <section class="rel-section">
          <h2 class="rel-title">Siblings</h2>
          <p class="text-muted text-sm" style="margin:0">Includes anyone who shares a biological parent, plus explicitly added siblings.</p>
          <div class="rel-cards">
            <PersonCard v-for="s in siblings" :key="s.id" :person="s" role="sibling" :clickable="true" @select="focusOn" />
            <span v-if="siblings.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleSiblings.length > 0" class="rel-add">
            <select v-model="selectedSibling">
              <option value="">Add sibling…</option>
              <option v-for="p in eligibleSiblings" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedSibling" @click="addSibling">Add</button>
          </div>
          <div v-for="s in siblings.filter(s => person?.siblingIds.includes(s.id))" :key="`rm-sib-${s.id}`">
            <button class="btn-ghost btn-sm" @click="store.removeSibling(id, s.id)">Remove {{ s.name }}</button>
          </div>
        </section>

        <!-- Spouse -->
        <section class="rel-section">
          <h2 class="rel-title">Spouse</h2>
          <div class="rel-cards">
            <PersonCard v-if="spouse" :person="spouse" role="spouse" :clickable="true" @select="focusOn" />
            <span v-else class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="!spouse" class="rel-add">
            <select v-model="selectedSpouse">
              <option value="">Set a spouse…</option>
              <option v-for="p in eligibleSpouses" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedSpouse" @click="setSpouse">Set</button>
          </div>
          <button v-if="spouse" class="btn-ghost btn-sm" @click="store.removeSpouse(id)">Remove spouse</button>
        </section>

        <!-- Biological Children -->
        <section class="rel-section">
          <h2 class="rel-title">Biological Children</h2>
          <div class="rel-cards">
            <PersonCard v-for="c in bioChildren" :key="c.id" :person="c" role="child" :clickable="true" @select="focusOn" />
            <span v-if="bioChildren.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleBioChildren.length > 0" class="rel-add">
            <select v-model="selectedBioChild">
              <option value="">Add biological child…</option>
              <option v-for="p in eligibleBioChildren" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedBioChild" @click="addBioChild">Add</button>
          </div>
        </section>

        <!-- Step Children -->
        <section class="rel-section">
          <h2 class="rel-title">Step Children</h2>
          <div class="rel-cards">
            <PersonCard v-for="c in stepChildren" :key="c.id" :person="c" role="step-child" :clickable="true" @select="focusOn" />
            <span v-if="stepChildren.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleStepChildren.length > 0" class="rel-add">
            <select v-model="selectedStepChild">
              <option value="">Add step child…</option>
              <option v-for="p in eligibleStepChildren" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedStepChild" @click="addStepChild">Add</button>
          </div>
        </section>

      </div>
    </template>
    <p v-else class="text-muted">Person not found.</p>
  </div>
</template>

<style scoped>
.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.detail-name { font-size: 1.75rem; font-weight: 700; }
.detail-header__actions { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
.detail-bio { margin-bottom: 2rem; font-size: 0.925rem; color: var(--text-muted); line-height: 1.7; }

.relationships {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
}

.rel-section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.rel-title {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin: 0;
}

.rel-cards { display: flex; flex-wrap: wrap; gap: 0.5rem; }

.rel-add { display: flex; gap: 0.5rem; align-items: center; }
.rel-add select { flex: 1; font-size: 0.85rem; }
</style>
