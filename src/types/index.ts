export interface Person {
  id: string
  name: string
  birthYear?: number
  deathYear?: number
  bio?: string
  parentIds: string[]       // biological parents (max 2)
  stepParentIds: string[]   // step parents (no limit)
  spouseId?: string
  siblingIds: string[]      // explicit siblings
}

export type PersonFormData = Omit<Person, 'id'>
