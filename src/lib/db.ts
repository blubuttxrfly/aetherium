import { Dexie, type Table } from 'dexie'

export type RealmTemplate =
  | 'free-scroll'
  | 'quantum-projection'
  | 'reading'
  | 'energy-healing'
  | 'channelling'

export interface Realm {
  id: string
  name: string
  description: string
  templateType: RealmTemplate
  createdAt: number
  updatedAt: number
}

export interface Scroll {
  id: string
  realmId: string
  title: string
  content: Record<string, unknown>
  tags: string[]
  templateFields?: Record<string, string>
  createdAt: number
  updatedAt: number
}

export class AetheriumDB extends Dexie {
  realms!: Table<Realm, string>
  scrolls!: Table<Scroll, string>

  constructor() {
    super('AetheriumDB')
    this.version(1).stores({
      realms: 'id, name, templateType, createdAt, updatedAt',
      scrolls: 'id, realmId, title, *tags, createdAt, updatedAt',
    })
  }
}

export const db = new AetheriumDB()
