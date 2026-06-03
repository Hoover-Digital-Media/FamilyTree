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

// Derived relationships for this person
const parents = computed(() =>
  person.value ? people.value.filter(p => person.value!.parentIds.includes(p.id)) : []
)
const children = computed(() =>
  person.value ? people.value.filter(p => p.parentIds.includes(id)) : []
)
const spouse = computed(() =>
  person.value?.spouseId ? people.value.find(p => p.id === person.value!.spouseId) : undefined
)

// People eligible to be set as parent (not self, not already parent, has room)
const eligibleParents = computed(() =>
  people.value.filter(p =>
    p.id !== id &&
    !person.value?.parentIds.includes(p.id) &&
    (person.value?.parentIds.length ?? 0) < 2
  )
)

// People eligible to be set as spouse (not self, not already spouse)
const eligibleSpouses = computed(() =>
  people.value.filter(p => p.id !== id && p.id !== person.value?.spouseId)
)

// People eligible to be set as child (not self, not already a child)
const eligibleChildren = computed(() =>
  people.value.filter(p =>
    p.id !== id &&
    !p.parentIds.includes(id) &&
    p.parentIds.length < 2
  )
)

const selectedParent  = ref('')
const selectedSpouse  = ref('')
const selectedChild   = ref('')

function addParent() {
  if (!selectedParent.value) return
  store.addParent(id, selectedParent.value)
  selectedParent.value = ''
}

function setSpouse() {
  if (!selectedSpouse.value) return
  store.setSpouse(id, selectedSpouse.value)
  selectedSpouse.value = ''
}

function addChild() {
  if (!selectedChild.value) return
  store.addParent(selectedChild.value, id)
  selectedChild.value = ''
}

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
          <RouterLink :to="{ name: 'edit', params: { id } }" class="btn-secondary btn-sm" style="display:inline-block">
            Edit
          </RouterLink>
          <button class="btn-secondary btn-sm" @click="focusOn(id)">View in Tree</button>
          <button class="btn-danger btn-sm" @click="handleDelete">Delete</button>
        </div>
      </div>

      <p v-if="person.bio" class="detail-bio card">{{ person.bio }}</p>

      <!-- Relationships section -->
      <div class="relationships">

        <!-- Parents -->
        <section class="rel-section">
          <h2 class="rel-title">Parents</h2>
          <div class="rel-cards">
            <PersonCard
              v-for="p in parents"
              :key="p.id"
              :person="p"
              role="parent"
              :clickable="true"
              @select="focusOn"
            />
            <span v-if="parents.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleParents.length > 0 && parents.length < 2" class="rel-add">
            <select v-model="selectedParent">
              <option value="">Add a parent…</option>
              <option v-for="p in eligibleParents" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedParent" @click="addParent">Add</button>
          </div>
          <div v-for="p in parents" :key="`rm-p-${p.id}`" class="rel-remove">
            <button class="btn-ghost btn-sm" @click="store.removeParent(id, p.id)">
              Remove {{ p.name }} as parent
            </button>
          </div>
        </section>

        <!-- Spouse -->
        <section class="rel-section">
          <h2 class="rel-title">Spouse</h2>
          <div class="rel-cards">
            <PersonCard
              v-if="spouse"
              :person="spouse"
              role="spouse"
              :clickable="true"
              @select="focusOn"
            />
            <span v-else class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="!spouse" class="rel-add">
            <select v-model="selectedSpouse">
              <option value="">Set a spouse…</option>
              <option v-for="p in eligibleSpouses" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedSpouse" @click="setSpouse">Set</button>
          </div>
          <button v-if="spouse" class="btn-ghost btn-sm" @click="store.removeSpouse(id)">
            Remove spouse
          </button>
        </section>

        <!-- Children -->
        <section class="rel-section">
          <h2 class="rel-title">Children</h2>
          <div class="rel-cards">
            <PersonCard
              v-for="c in children"
              :key="c.id"
              :person="c"
              role="child"
              :clickable="true"
              @select="focusOn"
            />
            <span v-if="children.length === 0" class="text-muted text-sm">None recorded.</span>
          </div>
          <div v-if="eligibleChildren.length > 0" class="rel-add">
            <select v-model="selectedChild">
              <option value="">Add a child…</option>
              <option v-for="p in eligibleChildren" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <button class="btn-secondary btn-sm" :disabled="!selectedChild" @click="addChild">Add</button>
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

.detail-bio {
  margin-bottom: 2rem;
  font-size: 0.925rem;
  color: var(--text-muted);
  line-height: 1.7;
}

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

.rel-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.rel-add {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.rel-add select { flex: 1; font-size: 0.85rem; }

.rel-remove { margin-top: -0.25rem; }
</style>
