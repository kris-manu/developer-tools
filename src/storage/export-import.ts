import type {
  ClipboardItem,
  ExportPayload,
  Note,
  Settings,
  Todo,
} from '../types'
import { EXPORT_VERSION } from '../types'
import { getAllClipboardItems, replaceAllClipboardItems } from './clipboard-db'
import { getAllNotes, replaceAllNotes } from './notes'
import { getAllTodos, replaceAllTodos } from './todos'
import { getSettings, saveSettings } from './settings'

export type ImportMode = 'merge' | 'replace'

function mergeById<T extends { id: string }>(existing: T[], imported: T[]): T[] {
  const map = new Map(existing.map((item) => [item.id, item]))
  for (const item of imported) {
    map.set(item.id, item)
  }
  return Array.from(map.values())
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isClipboardItem(value: unknown): value is ClipboardItem {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    typeof value.timestamp === 'number' &&
    typeof value.pinned === 'boolean'
  )
}

function isNote(value: unknown): value is Note {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.content === 'string' &&
    typeof value.createdAt === 'number' &&
    typeof value.updatedAt === 'number' &&
    typeof value.pinned === 'boolean'
  )
}

function isTodo(value: unknown): value is Todo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    typeof value.completed === 'boolean' &&
    typeof value.createdAt === 'number' &&
    typeof value.pinned === 'boolean'
  )
}

function isSettings(value: unknown): value is Settings {
  return isRecord(value) && typeof value.darkMode === 'boolean'
}

export function parseExportPayload(raw: unknown): ExportPayload {
  if (!isRecord(raw)) throw new Error('Invalid backup file')

  const clipboard = Array.isArray(raw.clipboard) ? raw.clipboard.filter(isClipboardItem) : []
  const notes = Array.isArray(raw.notes) ? raw.notes.filter(isNote) : []
  const todos = Array.isArray(raw.todos) ? raw.todos.filter(isTodo) : []
  const settings = isSettings(raw.settings) ? raw.settings : { darkMode: false }

  return {
    version: typeof raw.version === 'number' ? raw.version : EXPORT_VERSION,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
    clipboard,
    notes,
    todos,
    settings,
  }
}

export async function exportAllData(): Promise<ExportPayload> {
  const [clipboard, notes, todos, settings] = await Promise.all([
    getAllClipboardItems(),
    getAllNotes(),
    getAllTodos(),
    getSettings(),
  ])

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    clipboard,
    notes,
    todos,
    settings,
  }
}

export function downloadExport(data: ExportPayload): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `productivity-hub-backup-${Date.now()}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function importAllData(raw: unknown, mode: ImportMode): Promise<void> {
  const payload = parseExportPayload(raw)

  if (mode === 'replace') {
    await Promise.all([
      replaceAllClipboardItems(payload.clipboard),
      replaceAllNotes(payload.notes),
      replaceAllTodos(payload.todos),
      saveSettings(payload.settings),
    ])
    return
  }

  const [clipboard, notes, todos, settings] = await Promise.all([
    getAllClipboardItems(),
    getAllNotes(),
    getAllTodos(),
    getSettings(),
  ])

  await Promise.all([
    replaceAllClipboardItems(mergeById(clipboard, payload.clipboard)),
    replaceAllNotes(mergeById(notes, payload.notes)),
    replaceAllTodos(mergeById(todos, payload.todos)),
    saveSettings({ ...settings, darkMode: payload.settings.darkMode }),
  ])
}
