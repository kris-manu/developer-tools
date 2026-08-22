import { useCallback, useRef, useState } from 'react'
import type { TabId } from '../types'
import { toggleDarkMode } from '../storage/settings'
import { useSettings } from '../hooks/useSettings'
import { focusRef, useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import { SearchBar } from './components/SearchBar'
import { ClipboardTab } from './components/ClipboardTab'
import { TodosTab } from './components/TodosTab'
import { ScratchpadTab } from './components/ScratchpadTab'
import { SettingsPanel } from './components/SettingsPanel'
import '../styles/app.css'

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'clipboard', label: 'Clipboard', icon: '📋' },
  { id: 'todos', label: 'To-Do', icon: '✅' },
  { id: 'scratchpad', label: 'Notepad', icon: '📝' },
]

export default function App() {
  const { settings, setSettings, loading } = useSettings()
  const [activeTab, setActiveTab] = useState<TabId>('clipboard')
  const [query, setQuery] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [refreshToken, setRefreshToken] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)

  const handleDarkMode = useCallback(async () => {
    const updated = await toggleDarkMode()
    setSettings(updated)
  }, [setSettings])

  const switchTab = useCallback((tab: TabId) => {
    setActiveTab(tab)
    setQuery('')
    setSettingsOpen(false)
  }, [])

  useKeyboardShortcuts({
    onTab: switchTab,
    onFocusSearch: () => focusRef(searchRef),
    onToggleDarkMode: () => {
      void handleDarkMode()
    },
    onClearSearch: () => setQuery(''),
    onToggleSettings: () => setSettingsOpen((open) => !open),
    settingsOpen,
    query,
  })

  if (loading) {
    return (
      <div className={`app ${settings.darkMode ? 'dark' : ''}`}>
        <div className="empty-state">Loading…</div>
      </div>
    )
  }

  return (
    <div className={`app ${settings.darkMode ? 'dark' : ''}`}>
      <header className="header">
        <div className="header-top">
          <div className="header-brand">
            <span className="header-logo">⚡</span>
            <h1 className="title">Productivity Hub</h1>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className={`btn-icon ${settingsOpen ? 'active' : ''}`}
              id="settings-btn"
              onClick={() => setSettingsOpen((open) => !open)}
              aria-label="Settings and shortcuts"
              title="Settings (?)"
            >
              ⚙️
            </button>
            <button
              type="button"
              id="darkmode-btn"
              className="btn-icon theme-toggle"
              onClick={() => void handleDarkMode()}
              aria-label={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={settings.darkMode ? 'Light mode (D)' : 'Dark mode (D)'}
            >
              {settings.darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
        {activeTab !== 'scratchpad' && (
          <SearchBar
            ref={searchRef}
            value={query}
            onChange={setQuery}
            placeholder={`Search ${activeTab === 'clipboard' ? 'clipboard' : 'tasks'}… ( / )`}
          />
        )}
      </header>

      {settingsOpen ? (
        <SettingsPanel
          onClose={() => setSettingsOpen(false)}
          onDataChanged={() => setRefreshToken((value) => value + 1)}
        />
      ) : (
        <>
          <nav className="tabs" role="tablist">
            {TABS.map((tab, index) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => switchTab(tab.id)}
                title={`Shortcut: ${index + 1}`}
              >
                <span className="tab-icon">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          <main className="main">
            {activeTab === 'clipboard' && (
              <ClipboardTab query={query} refreshToken={refreshToken} />
            )}
            {activeTab === 'todos' && <TodosTab query={query} refreshToken={refreshToken} />}
            {activeTab === 'scratchpad' && <ScratchpadTab />}
          </main>
        </>
      )}
    </div>
  )
}
