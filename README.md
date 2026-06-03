# FamilyTree

An interactive family tree app built with Vue 3, TypeScript, Pinia, and Vue Router. The capstone project for the **Vue Foundations** course on the [Hoover Digital Media Learning Platform](https://learn.hooverdigitalmedia.com).

**[Live App](https://hoover-digital-media.github.io/FamilyTree/)** · **[Vue Foundations Course](https://learn.hooverdigitalmedia.com/courses/vue/)**

---

## What it does

FamilyTree lets you build and explore a family tree through a **focus-view interface** — the selected person is always centered, with their parents above, children below, and spouse alongside. Click any family member to re-center the view on them.

- Add people with name, birth year, death year, and a short bio
- Record parents (up to 2), a spouse, and children for each person
- Navigate the tree by clicking cards or using the jump-to dropdown
- All data persists in `localStorage` — your tree survives page refreshes

## Tech stack

| Tool | Purpose |
|---|---|
| Vue 3 | UI framework (Composition API, `<script setup>`) |
| TypeScript | Static typing throughout |
| Vite | Build tool and dev server |
| Vue Router 4 | Client-side routing |
| Pinia | Global state management |
| pinia-plugin-persistedstate | localStorage persistence |

## Data model

```typescript
interface Person {
  id: string
  name: string
  birthYear?: number
  deathYear?: number
  bio?: string
  parentIds: string[]  // max 2
  spouseId?: string
}
```

Children are always **derived** — a person is your child if your `id` appears in their `parentIds[]`. The store holds a flat `Person[]` array; all family relationships are computed properties.

## Project structure

```
src/
├── components/
│   ├── FocusView/     ← 3-row tree layout (parents / focus+spouse / children)
│   ├── PersonCard/    ← individual card with focus/parent/child/spouse variants
│   └── PersonForm/    ← reusable add/edit form
├── composables/       ← (reserved for useFamilyTree composable)
├── router/
│   └── index.ts       ← 4 routes: /, /person/:id, /add, /edit/:id
├── stores/
│   └── familyStore.ts ← Pinia store with computed relationships + CRUD actions
├── types/
│   └── index.ts       ← Person interface, PersonFormData type
└── views/
    ├── HomeView.vue          ← FocusView + jump-to dropdown
    ├── AddPersonView.vue     ← add form
    ├── EditPersonView.vue    ← edit form
    └── PersonDetailView.vue  ← detail + relationship management
```

## Routes

| Path | View | Description |
|---|---|---|
| `/` | HomeView | Focus-view tree — the main experience |
| `/person/:id` | PersonDetailView | Full profile + relationship management |
| `/add` | AddPersonView | Add a new person |
| `/edit/:id` | EditPersonView | Edit an existing person |

## Vue concepts demonstrated

| Concept | Where |
|---|---|
| `ref<T>()` / `computed<T>()` | Store, form state, derived relationships |
| `v-model` | All form inputs |
| `v-for` / `v-if` | Family card lists, empty states |
| `defineProps<T>()` | PersonCard, PersonForm |
| `defineEmits<T>()` | PersonCard select/focus events |
| Vue Router | Navigation, typed route params, `useRoute`/`useRouter` |
| Pinia (Composition API style) | Family registry store |
| `storeToRefs()` | Reactive destructuring from the store |
| `pinia-plugin-persistedstate` | Automatic localStorage sync |

## Getting started

```bash
git clone https://github.com/Hoover-Digital-Media/FamilyTree.git
cd FamilyTree
npm install
npm run dev
```

Open `http://localhost:5173/FamilyTree/` in your browser.

## Build

```bash
npm run build
```

Output goes to `dist/`. Deployed automatically to GitHub Pages via GitHub Actions on push to `main`.

## Course context

FamilyTree is the capstone for **Vue Foundations** on the Hoover Digital Media Learning Platform. The course teaches Vue 3 with TypeScript across 7 modules — getting started, reactivity and templates, components, Vue Router, Pinia, composables and lifecycle — then guides students through building this app from scratch in Module 07.

Previous courses in the JavaScript Development Track:
- [BudgetBuddy](https://github.com/Hoover-Digital-Media/BudgetBuddy) — Intermediate JavaScript
- [AceIt](https://github.com/Hoover-Digital-Media/AceIt) — TypeScript Foundations
- [CinemaVault](https://github.com/Hoover-Digital-Media/CinemaVault) — Angular Foundations
- [ZeroBudget](https://github.com/Hoover-Digital-Media/ZeroBudget) — React Foundations
