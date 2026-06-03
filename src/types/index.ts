export interface Person {
  id: string
  name: string
  birthYear?: number
  deathYear?: number
  bio?: string
  parentIds: string[]
  spouseId?: string
}

export type PersonFormData = Omit<Person, 'id'>
