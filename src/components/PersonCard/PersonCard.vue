<script setup lang="ts">
import type { Person } from '../../types'

const props = defineProps<{
  person: Person
  role?: 'focus' | 'parent' | 'step-parent' | 'child' | 'step-child' | 'spouse' | 'sibling'
  clickable?: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

function formatYears(p: Person): string {
  if (!p.birthYear && !p.deathYear) return ''
  const birth = p.birthYear ?? '?'
  if (p.deathYear) return `${birth} – ${p.deathYear}`
  return `b. ${birth}`
}
</script>

<template>
  <div
    :class="['person-card', `person-card--${role ?? 'default'}`, { 'person-card--clickable': clickable }]"
    @click="clickable && emit('select', person.id)"
  >
    <div class="person-card__avatar">{{ person.name.charAt(0).toUpperCase() }}</div>
    <div class="person-card__info">
      <span class="person-card__name">{{ person.name }}</span>
      <span v-if="formatYears(person)" class="person-card__years">{{ formatYears(person) }}</span>
      <span class="person-card__role-label">{{ role }}</span>
    </div>
  </div>
</template>

<style scoped>
.person-card {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.75rem 1rem;
  min-width: 140px;
  max-width: 200px;
  transition: border-color 0.15s, box-shadow 0.15s;
  user-select: none;
}

.person-card--clickable {
  cursor: pointer;
}
.person-card--clickable:hover {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-light);
}

.person-card--focus {
  border-color: var(--accent);
  background: var(--accent-light);
  box-shadow: 0 0 0 2px var(--accent);
  min-width: 180px;
}

.person-card--parent      { border-color: #4a9eff44; }
.person-card--step-parent { border-color: #4a9eff22; border-style: dashed; }
.person-card--child       { border-color: var(--green); opacity: 0.85; }
.person-card--step-child  { border-color: #4ade8044; border-style: dashed; opacity: 0.85; }
.person-card--spouse      { border-color: #f472b644; }
.person-card--sibling     { border-color: #fb923c44; }

.person-card__avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.person-card--focus .person-card__avatar {
  width: 2.5rem;
  height: 2.5rem;
  font-size: 1rem;
}

.person-card__info {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  overflow: hidden;
}

.person-card__name {
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.person-card--focus .person-card__name { font-size: 1rem; }

.person-card__years {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.person-card__role-label {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  opacity: 0.7;
}
</style>
