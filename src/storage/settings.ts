import type { Settings } from '../types'
import { DEFAULT_SETTINGS } from '../types'

const SETTINGS_KEY = 'settings'

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.sync.get(SETTINGS_KEY)
  const stored = result[SETTINGS_KEY] as Settings | undefined
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.sync.set({ [SETTINGS_KEY]: settings })
}

export async function toggleDarkMode(): Promise<Settings> {
  const current = await getSettings()
  const updated = { ...current, darkMode: !current.darkMode }
  await saveSettings(updated)
  return updated
}
