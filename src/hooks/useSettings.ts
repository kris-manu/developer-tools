import { useEffect, useState } from 'react'
import type { Settings } from '../types'
import { getSettings } from '../storage/settings'

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({ darkMode: false })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSettings().then((s) => {
      setSettings(s)
      setLoading(false)
    })

    const onChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area !== 'sync' || !changes.settings) return
      const next = changes.settings.newValue as Settings | undefined
      if (next) setSettings(next)
    }

    chrome.storage.onChanged.addListener(onChange)
    return () => chrome.storage.onChanged.removeListener(onChange)
  }, [])

  return { settings, setSettings, loading }
}
