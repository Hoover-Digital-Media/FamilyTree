export interface SpouseRelationship {
  personId: string
  marriageDate?: string   // free-form: "1995", "June 1995", "June 12, 1995"
  divorceDate?: string    // undefined = currently married
}

export interface Person {
  id: string
  name: string
  birthYear?: number
  deathYear?: number
  bio?: string
  parentIds: string[]           // biological parents (max 2)
  stepParentIds: string[]       // step parents (no limit)
  spouses: SpouseRelationship[] // ordered list; no divorceDate = current
  siblingIds: string[]          // explicit siblings
}

export type PersonFormData = Omit<Person, 'id'>
