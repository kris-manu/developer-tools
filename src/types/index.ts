export interface ClipboardItem {
  id: string
  text: string
  timestamp: number
  pinned: boolean
  sourceUrl?: string
}

export interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
  pinned: boolean
}

export interface Scratchpad {
  content: string
  updatedAt: number
}

export interface Settings {
  darkMode: boolean
}

export type TabId = 'clipboard' | 'todos' | 'scratchpad'

export const EXPORT_VERSION = 2

export interface ExportPayload {
  version: number
  exportedAt: string
  clipboard: ClipboardItem[]
  todos: Todo[]
  scratchpad: string
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  darkMode: false,
}
