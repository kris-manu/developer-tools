import { useRef, useState, type ChangeEvent } from 'react'
import type { ImportMode } from '../../storage/export-import'
import { downloadExport, exportAllData, importAllData } from '../../storage/export-import'

interface SettingsPanelProps {
  onClose: () => void
  onDataChanged: () => void
}

export function SettingsPanel({ onClose, onDataChanged }: SettingsPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [importMode, setImportMode] = useState<ImportMode>('merge')
  const [busy, setBusy] = useState(false)

  const handleExport = async () => {
    setBusy(true)
    setStatus(null)
    try {
      const data = await exportAllData()
      downloadExport(data)
      setStatus('Backup downloaded.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Export failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setBusy(true)
    setStatus(null)
    try {
      const text = await file.text()
      const raw = JSON.parse(text) as unknown
      await importAllData(raw, importMode)
      onDataChanged()
      setStatus(importMode === 'replace' ? 'Data replaced successfully.' : 'Data merged successfully.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Import failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings-panel">
      <div className="settings-header">
        <h2>Settings</h2>
        <button type="button" className="btn-icon" onClick={onClose} aria-label="Close settings">
          ×
        </button>
      </div>

      <div className="settings-section">
        <h3>Data</h3>
        <p className="settings-copy">Export or import clipboard history, to-do tasks, scratchpad, and settings.</p>
        <div className="settings-actions">
          <button type="button" className="btn primary" onClick={handleExport} disabled={busy}>
            Export backup
          </button>
          <label className="btn secondary import-label">
            Import backup
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={handleImport}
              disabled={busy}
            />
          </label>
        </div>
        <div className="import-mode">
          <label>
            <input
              type="radio"
              name="importMode"
              checked={importMode === 'merge'}
              onChange={() => setImportMode('merge')}
            />
            Merge with existing
          </label>
          <label>
            <input
              type="radio"
              name="importMode"
              checked={importMode === 'replace'}
              onChange={() => setImportMode('replace')}
            />
            Replace all data
          </label>
        </div>
      </div>

      <div className="settings-section">
        <h3>Keyboard shortcuts</h3>
        <ul className="shortcut-list">
          <li><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> Switch tabs (Clipboard / To-Do / Notepad)</li>
          <li><kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> Focus search</li>
          <li><kbd>D</kbd> Toggle dark mode</li>
          <li><kbd>?</kbd> Open settings</li>
          <li><kbd>Esc</kbd> Clear search / close settings</li>
          <li><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Y</kbd> Open extension (Chrome)</li>
        </ul>
      </div>

      {status && <p className="settings-status">{status}</p>}
    </section>
  )
}
