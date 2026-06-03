<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useFamilyStore } from '../../stores/familyStore'
import PersonCard from '../PersonCard/PersonCard.vue'

const store = useFamilyStore()
const router = useRouter()

function focus(id: string) {
  store.setFocus(id)
}

function goToDetail(id: string) {
  router.push({ name: 'person', params: { id } })
}
</script>

<template>
  <div class="focus-view">
    <!-- Empty state -->
    <div v-if="store.people.length === 0" class="focus-view__empty">
      <p class="empty-state">No people in your family tree yet.</p>
      <RouterLink to="/add" class="btn-primary" style="display:inline-block;padding:0.5rem 1.25rem;border-radius:6px">
        Add the first person
      </RouterLink>
    </div>

    <template v-else-if="store.focusPerson">

      <!-- Parents row: bio parents + step parents -->
      <div class="focus-row focus-row--parents">
        <template v-if="store.parents.length === 0 && store.stepParents.length === 0">
          <span class="placeholder-label">No parents recorded</span>
        </template>
        <PersonCard
          v-for="parent in store.parents"
          :key="parent.id"
          :person="parent"
          role="parent"
          :clickable="true"
          @select="focus"
        />
        <template v-if="store.stepParents.length > 0">
          <div v-if="store.parents.length > 0" class="row-divider" />
          <PersonCard
            v-for="sp in store.stepParents"
            :key="sp.id"
            :person="sp"
            role="step-parent"
            :clickable="true"
            @select="focus"
          />
        </template>
      </div>

      <!-- Connector: parents → focus -->
      <div class="connector connector--down" />

      <!-- Siblings + Focus + Spouse row -->
      <div class="focus-row focus-row--main">
        <!-- Siblings (left side) -->
        <template v-if="store.siblings.length > 0">
          <div class="siblings-group">
            <PersonCard
              v-for="sib in store.siblings"
              :key="sib.id"
              :person="sib"
              role="sibling"
              :clickable="true"
              @select="focus"
            />
          </div>
          <div class="connector connector--horizontal" />
        </template>

        <!-- Focus person -->
        <PersonCard
          :person="store.focusPerson"
          role="focus"
          @click="goToDetail(store.focusPerson!.id)"
          style="cursor:pointer"
        />

        <!-- Spouse (right side) -->
        <template v-if="store.currentSpouse">
          <div class="connector connector--horizontal" />
          <PersonCard
            :person="store.currentSpouse"
            role="spouse"
            :clickable="true"
            @select="focus"
          />
        </template>
        <span v-else class="placeholder-label placeholder-label--inline">No spouse recorded</span>
      </div>

      <!-- Connector: focus → children -->
      <div v-if="store.children.length > 0 || store.stepChildren.length > 0" class="connector connector--down" />

      <!-- Children row: bio children + step children -->
      <div
        v-if="store.children.length > 0 || store.stepChildren.length > 0"
        class="focus-row focus-row--children"
      >
        <PersonCard
          v-for="child in store.children"
          :key="child.id"
          :person="child"
          role="child"
          :clickable="true"
          @select="focus"
        />
        <template v-if="store.stepChildren.length > 0">
          <div v-if="store.children.length > 0" class="row-divider" />
          <PersonCard
            v-for="sc in store.stepChildren"
            :key="sc.id"
            :person="sc"
            role="step-child"
            :clickable="true"
            @select="focus"
          />
        </template>
      </div>
      <div v-else class="focus-row focus-row--children">
        <span class="placeholder-label">No children recorded</span>
      </div>

      <!-- Actions -->
      <div class="focus-actions">
        <button class="btn-secondary btn-sm" @click="goToDetail(store.focusPerson.id)">
          View / Edit
        </button>
        <RouterLink to="/add" class="btn-secondary btn-sm" style="display:inline-block">
          + Add Person
        </RouterLink>
      </div>
    </template>
  </div>
</template>

<style scoped>
.focus-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  padding: 1rem 0;
}

.focus-view__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 4rem 0;
}

.focus-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.focus-row--main { gap: 0; }

.siblings-group {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.row-divider {
  width: 1px;
  height: 2.5rem;
  background: var(--border);
  flex-shrink: 0;
  margin: 0 0.5rem;
  border-left: 1px dashed var(--border);
}

.connector { background: var(--border); }
.connector--down { width: 2px; height: 2rem; margin: 0 auto; }
.connector--horizontal { width: 2rem; height: 2px; flex-shrink: 0; }

.placeholder-label {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-style: italic;
  padding: 0.5rem;
}

.placeholder-label--inline { margin-left: 1rem; }

.focus-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 2rem;
}
</style>
