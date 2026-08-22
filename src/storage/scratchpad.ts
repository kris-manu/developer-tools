import type { Scratchpad } from '../types'

const SCRATCHPAD_KEY = 'scratchpad'

export async function getScratchpad(): Promise<Scratchpad> {
  const result = await chrome.storage.local.get(SCRATCHPAD_KEY)
  const stored = result[SCRATCHPAD_KEY] as Scratchpad | undefined
  return stored ?? { content: '', updatedAt: 0 }
}

export async function saveScratchpad(content: string): Promise<Scratchpad> {
  const pad: Scratchpad = { content, updatedAt: Date.now() }
  await chrome.storage.local.set({ [SCRATCHPAD_KEY]: pad })
  return pad
}

export async function clearScratchpad(): Promise<void> {
  await chrome.storage.local.set({ [SCRATCHPAD_KEY]: { content: '', updatedAt: Date.now() } })
}
