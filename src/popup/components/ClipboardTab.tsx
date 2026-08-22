import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ClipboardItem } from '../../types'
import {
  addClipboardItem,
  deleteClipboardItem,
  getAllClipboardItems,
  toggleClipboardPin,
} from '../../storage/clipboard-db'
import { copyToClipboard, formatRelativeTime, truncate } from '../../lib/utils'
import { PinButton } from './PinButton'

interface ClipboardTabProps {
  query: string
  refreshToken?: number
}

export function ClipboardTab({ query, refreshToken = 0 }: ClipboardTabProps) {
  const [items, setItems] = useState<ClipboardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const data = await getAllClipboardItems()
    setItems(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshToken])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => item.text.toLowerCase().includes(q))
  }, [items, query])

  const handleCopy = async (item: ClipboardItem) => {
    await copyToClipboard(item.text)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  useEffect(() => {
    let lastText = "";

    const watchClipboard = async () => {
      try {
        const text = await navigator.clipboard.readText();

        if (
          text.trim() &&
          text !== lastText &&
          !items.some(item => item.text === text)
        ) {
          lastText = text;
          await addClipboardItem(text);
          await load();
        }
      } catch {
        // Permission denied or clipboard unavailable
      }
    };

    const interval = setInterval(watchClipboard, 800);

    return () => clearInterval(interval);
  }, [items, load]);
  const handleDelete = async (id: string) => {
    await deleteClipboardItem(id)
    await load()
  }

  const handlePin = async (id: string) => {
    await toggleClipboardPin(id)
    await load()
  }

  if (loading) {
    return <div className="empty-state">Loading clipboard…</div>
  }

  return (
    <div className="tab-panel">


      {filtered.length === 0 ? (
        <div className="empty-state">
          {query ? 'No matches found.' : 'Copy text in any tab to capture it here.'}
        </div>
      ) : (
        <ul className="item-list">
          {filtered.map((item) => (
            <li key={item.id} className={`item-card ${item.pinned ? 'is-pinned' : ''}`}>
              <button
                type="button"
                className="item-body"
                onClick={() => handleCopy(item)}
                title="Click to copy"
              >
                <p className="item-text">{truncate(item.text, 200)}</p>
                <div className="item-meta">
                  <span>{formatRelativeTime(item.timestamp)}</span>
                  {copiedId === item.id && <span className="copied-badge">Copied!</span>}
                </div>
              </button>
              <div className="item-actions">
                <PinButton pinned={item.pinned} onToggle={() => handlePin(item.id)} />
                <button
                  type="button"
                  className="btn-icon delete-btn"
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete"
                  title="Delete"
                >
                  🗑
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
