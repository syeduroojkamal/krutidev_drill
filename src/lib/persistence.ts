import type { AppState } from './types'

const DATABASE_NAME = 'krutidev-drill'
const DATABASE_VERSION = 1
const STORE_NAME = 'app-state'
const STATE_KEY = 'current'

export function createEmptyState(): AppState {
  return {
    schemaVersion: 1,
    activeDeckIds: [],
    reviews: {},
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'key' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open browser storage.'))
    request.onblocked = () => reject(new Error('Browser storage upgrade is blocked by another tab.'))
  })
}

function waitForTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error ?? new Error('Browser storage transaction was aborted.'))
    transaction.onerror = () => reject(transaction.error ?? new Error('Browser storage transaction failed.'))
  })
}

export async function loadAppState(): Promise<AppState> {
  const database = await openDatabase()
  try {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const transactionDone = waitForTransaction(transaction)
    const request = transaction.objectStore(STORE_NAME).get(STATE_KEY) as IDBRequest<
      { key: string; state: AppState } | undefined
    >
    const record = await new Promise<{ key: string; state: AppState } | undefined>(
      (resolve, reject) => {
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error ?? new Error('Could not read browser storage.'))
      },
    )
    await transactionDone
    return record?.state ?? createEmptyState()
  } finally {
    database.close()
  }
}

export async function saveAppState(state: AppState): Promise<void> {
  const database = await openDatabase()
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const transactionDone = waitForTransaction(transaction)
    transaction.objectStore(STORE_NAME).put({ key: STATE_KEY, state })
    await transactionDone
  } finally {
    database.close()
  }
}
