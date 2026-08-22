import type {
  ClipboardItem,
  ExportPayload,
  Settings,
  Todo,
} from '../types'
import { EXPORT_VERSION } from '../types'
import { getAllClipboardItems, replaceAllClipboardItems } from './clipboard-db'
import { getAllTodos, replaceAllTodos } from './todos'
import { getScratchpad, saveScratchpad } from './scratchpad'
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
  const todos = Array.isArray(raw.todos) ? raw.todos.filter(isTodo) : []
  const scratchpad =
    isRecord(raw.scratchpad) && typeof raw.scratchpad.content === 'string'
      ? (raw.scratchpad as { content: string }).content
      : typeof raw.scratchpad === 'string'
        ? raw.scratchpad
        : ''
  const settings = isSettings(raw.settings) ? raw.settings : { darkMode: false }

  return {
    version: typeof raw.version === 'number' ? raw.version : EXPORT_VERSION,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
    clipboard,
    todos,
    scratchpad,
    settings,
  }
}

export async function exportAllData(): Promise<ExportPayload> {
  const [clipboard, todos, pad, settings] = await Promise.all([
    getAllClipboardItems(),
    getAllTodos(),
    getScratchpad(),
    getSettings(),
  ])

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    clipboard,
    todos,
    scratchpad: pad.content,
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
      replaceAllTodos(payload.todos),
      saveScratchpad(payload.scratchpad),
      saveSettings(payload.settings),
    ])
    return
  }

  const [clipboard, todos, settings] = await Promise.all([
    getAllClipboardItems(),
    getAllTodos(),
    getSettings(),
  ])

  await Promise.all([
    replaceAllClipboardItems(mergeById(clipboard, payload.clipboard)),
    replaceAllTodos(mergeById(todos, payload.todos)),
    // Merge scratchpad: append imported content if non-empty
    payload.scratchpad
      ? getScratchpad().then((pad) =>
          saveScratchpad(
            pad.content ? `${pad.content}\n\n---\n\n${payload.scratchpad}` : payload.scratchpad,
          ),
        )
      : Promise.resolve(),
    saveSettings({ ...settings, darkMode: payload.settings.darkMode }),
  ])
}
