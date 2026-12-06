import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'alcoholycs'
const STORE = 'kv'

let dbPromise: Promise<IDBPDatabase> | null = null

function db(): Promise<IDBPDatabase> {
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(d) {
      d.createObjectStore(STORE)
    },
  })
  return dbPromise
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  const d = await db()
  return (await d.get(STORE, key)) as T | undefined
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const d = await db()
  await d.put(STORE, value, key)
}

export async function kvClear(): Promise<void> {
  const d = await db()
  await d.clear(STORE)
}
