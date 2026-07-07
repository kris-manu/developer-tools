export interface ClipboardItem {
  id: string
  text: string
  timestamp: number
  pinned: boolean
  sourceUrl?: string
}

export interface Note {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  pinned: boolean
}

export interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
  pinned: boolean
}

export interface Settings {
  darkMode: boolean
}

export type TabId = 'clipboard' | 'notes' | 'todos'

export const EXPORT_VERSION = 1

export interface ExportPayload {
  version: number
  exportedAt: string
  clipboard: ClipboardItem[]
  notes: Note[]
  todos: Todo[]
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  darkMode: false,
}
