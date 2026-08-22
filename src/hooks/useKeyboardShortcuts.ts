import { useEffect, type RefObject } from 'react'
import type { TabId } from '../types'

interface ShortcutHandlers {
  onTab: (tab: TabId) => void
  onFocusSearch: () => void
  onToggleDarkMode: () => void
  onClearSearch: () => void
  onToggleSettings: () => void
  settingsOpen: boolean
  query: string
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

export function useKeyboardShortcuts({
  onTab,
  onFocusSearch,
  onToggleDarkMode,
  onClearSearch,
  onToggleSettings,
  settingsOpen,
  query,
}: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = isTypingTarget(event.target)

      if (event.key === 'Escape') {
        if (settingsOpen) {
          event.preventDefault()
          onToggleSettings()
          return
        }
        if (query) {
          event.preventDefault()
          onClearSearch()
        }
        return
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onFocusSearch()
        return
      }

      if (!typing && event.key === '/') {
        event.preventDefault()
        onFocusSearch()
        return
      }

      if (!typing && event.key === '?') {
        event.preventDefault()
        onToggleSettings()
        return
      }

      if (!typing && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        onToggleDarkMode()
        return
      }

      if (!typing && ['1', '2', '3'].includes(event.key)) {
        event.preventDefault()
        const tabs: TabId[] = ['clipboard', 'todos', 'scratchpad']
        onTab(tabs[Number(event.key) - 1])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    onTab,
    onFocusSearch,
    onToggleDarkMode,
    onClearSearch,
    onToggleSettings,
    settingsOpen,
    query,
  ])
}

export function focusRef(ref: RefObject<HTMLInputElement | null>) {
  ref.current?.focus()
  ref.current?.select()
}
