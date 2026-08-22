import { useCallback, useEffect, useRef, useState } from 'react'
import { clearScratchpad, getScratchpad, saveScratchpad } from '../../storage/scratchpad'
import { formatRelativeTime } from '../../lib/utils'

export function ScratchpadTab() {
  const [content, setContent] = useState('')
  const [savedAt, setSavedAt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [confirmClear, setConfirmClear] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load from storage on mount
  useEffect(() => {
    getScratchpad().then((pad) => {
      setContent(pad.content)
      setSavedAt(pad.updatedAt)
      updateCounts(pad.content)
    })
  }, [])

  function updateCounts(text: string) {
    setCharCount(text.length)
    setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0)
  }

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setContent(val)
    updateCounts(val)
    setSaving(true)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      const pad = await saveScratchpad(val)
      setSavedAt(pad.updatedAt)
      setSaving(false)
    }, 500)
  }, [])

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 3000)
      return
    }
    await clearScratchpad()
    setContent('')
    setSavedAt(Date.now())
    setWordCount(0)
    setCharCount(0)
    setConfirmClear(false)
  }

  return (
    <div className="scratchpad-panel">
      <div className="scratchpad-toolbar">
        <div className="scratchpad-counts">
          <span className="count-badge">{wordCount} words</span>
          <span className="count-sep">·</span>
          <span className="count-badge">{charCount} chars</span>
        </div>
        <div className="scratchpad-status">
          {saving ? (
            <span className="save-indicator saving">Saving…</span>
          ) : savedAt > 0 ? (
            <span className="save-indicator saved">✓ Saved {formatRelativeTime(savedAt)}</span>
          ) : null}
        </div>
        <button
          type="button"
          className={`btn-clear ${confirmClear ? 'danger' : ''}`}
          onClick={handleClear}
          title={confirmClear ? 'Click again to confirm clear' : 'Clear scratchpad'}
        >
          {confirmClear ? '⚠ Confirm clear' : 'Clear'}
        </button>
      </div>

      <textarea
        id="scratchpad-textarea"
        className="scratchpad-textarea"
        value={content}
        onChange={handleChange}
        placeholder="Start typing your notes here… changes are saved automatically."
        spellCheck
        autoFocus
      />
    </div>
  )
}
