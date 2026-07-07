import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Note } from '../../types'
import {
  addNote,
  deleteNote,
  getAllNotes,
  toggleNotePin,
  updateNote,
} from '../../storage/notes'
import { formatRelativeTime } from '../../lib/utils'
import { PinButton } from './PinButton'

interface NotesTabProps {
  query: string
  refreshToken?: number
}

export function NotesTab({ query, refreshToken = 0 }: NotesTabProps) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  const load = useCallback(async () => {
    setNotes(await getAllNotes())
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshToken])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return notes
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
    )
  }, [notes, query])

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() && !content.trim()) return
    await addNote(title, content)
    setTitle('')
    setContent('')
    await load()
  }

  const startEdit = (note: Note) => {
    setEditingId(note.id)
    setEditTitle(note.title)
    setEditContent(note.content)
  }

  const saveEdit = async () => {
    if (!editingId) return
    const note = notes.find((n) => n.id === editingId)
    if (!note) return
    await updateNote({ ...note, title: editTitle, content: editContent })
    setEditingId(null)
    await load()
  }

  const handleDelete = async (id: string) => {
    await deleteNote(id)
    if (editingId === id) setEditingId(null)
    await load()
  }

  const handlePin = async (id: string) => {
    await toggleNotePin(id)
    await load()
  }

  if (loading) {
    return <div className="empty-state">Loading notes…</div>
  }

  return (
    <div className="tab-panel">
      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Write your note…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <button type="submit" className="btn primary">
          + Add note
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {query ? 'No matching notes.' : 'No notes yet. Add one above!'}
        </div>
      ) : (
        <ul className="item-list">
          {filtered.map((note) => (
            <li key={note.id} className={`item-card ${note.pinned ? 'is-pinned' : ''}`}>
              {editingId === note.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={4}
                  />
                  <div className="edit-actions">
                    <button type="button" className="btn primary" onClick={saveEdit}>
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="item-body static">
                    <h3 className="note-title">{note.title}</h3>
                    <p className="item-text">{note.content || '(empty)'}</p>
                    <div className="item-meta">
                      <span>{formatRelativeTime(note.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="item-actions vertical">
                    <PinButton pinned={note.pinned} onToggle={() => handlePin(note.id)} />
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => startEdit(note)}
                      aria-label="Edit"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="btn-icon delete-btn"
                      onClick={() => handleDelete(note.id)}
                      aria-label="Delete"
                      title="Delete"
                    >
                      🗑
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
