import type { ClipboardItem } from '../types'
import { generateId } from '../lib/id'

const DB_NAME = 'productivity-hub'
const DB_VERSION = 1
const STORE = 'clipboard'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('timestamp', 'timestamp')
        store.createIndex('pinned', 'pinned')
      }
    }
  })
}

function sortItems(items: ClipboardItem[]): ClipboardItem[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.timestamp - a.timestamp
  })
}

export async function getAllClipboardItems(): Promise<ClipboardItem[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).getAll()
    request.onsuccess = () => resolve(sortItems(request.result as ClipboardItem[]))
    request.onerror = () => reject(request.error)
  })
}

export async function addClipboardItem(
  text: string,
  sourceUrl?: string,
): Promise<ClipboardItem> {
  const trimmed = text.trim()
  if (!trimmed) throw new Error('Empty clipboard text')

  const existing = await getAllClipboardItems()
  const duplicate = existing.find((item) => item.text === trimmed)
  if (duplicate) {
    duplicate.timestamp = Date.now()
    if (sourceUrl) duplicate.sourceUrl = sourceUrl
    await updateClipboardItem(duplicate)
    return duplicate
  }

  const item: ClipboardItem = {
    id: generateId(),
    text: trimmed,
    timestamp: Date.now(),
    pinned: false,
    sourceUrl,
  }

  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const request = tx.objectStore(STORE).add(item)
    request.onsuccess = () => resolve(item)
    request.onerror = () => reject(request.error)
  })
}

export async function updateClipboardItem(item: ClipboardItem): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const request = tx.objectStore(STORE).put(item)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function deleteClipboardItem(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const request = tx.objectStore(STORE).delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function replaceAllClipboardItems(items: ClipboardItem[]): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    store.clear()
    for (const item of items) {
      store.put(item)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function toggleClipboardPin(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    const getReq = store.get(id)
    getReq.onsuccess = () => {
      const item = getReq.result as ClipboardItem | undefined
      if (!item) {
        reject(new Error('Item not found'))
        return
      }
      item.pinned = !item.pinned
      store.put(item)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
