import type { Note } from '../types'
import { generateId } from '../lib/id'

const NOTES_KEY = 'notes'

function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
}

export async function getAllNotes(): Promise<Note[]> {
  const result = await chrome.storage.local.get(NOTES_KEY)
  const notes = (result[NOTES_KEY] as Note[] | undefined) ?? []
  return sortNotes(notes)
}

async function saveNotes(notes: Note[]): Promise<void> {
  await chrome.storage.local.set({ [NOTES_KEY]: notes })
}

export async function addNote(title: string, content: string): Promise<Note> {
  const now = Date.now()
  const note: Note = {
    id: generateId(),
    title: title.trim() || 'Untitled',
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
    pinned: false,
  }
  const notes = await getAllNotes()
  notes.unshift(note)
  await saveNotes(notes)
  return note
}

export async function updateNote(note: Note): Promise<void> {
  const notes = await getAllNotes()
  const index = notes.findIndex((n) => n.id === note.id)
  if (index === -1) throw new Error('Note not found')
  notes[index] = { ...note, updatedAt: Date.now() }
  await saveNotes(notes)
}

export async function deleteNote(id: string): Promise<void> {
  const notes = await getAllNotes()
  await saveNotes(notes.filter((n) => n.id !== id))
}

export async function replaceAllNotes(notes: Note[]): Promise<void> {
  await saveNotes(notes)
}

export async function toggleNotePin(id: string): Promise<void> {
  const notes = await getAllNotes()
  const note = notes.find((n) => n.id === id)
  if (!note) throw new Error('Note not found')
  note.pinned = !note.pinned
  note.updatedAt = Date.now()
  await saveNotes(notes)
}
