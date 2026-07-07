import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Todo } from '../../types'
import {
  addTodo,
  deleteTodo,
  getAllTodos,
  toggleTodoComplete,
  toggleTodoPin,
} from '../../storage/todos'
import { PinButton } from './PinButton'

interface TodosTabProps {
  query: string
  refreshToken?: number
}

export function TodosTab({ query, refreshToken = 0 }: TodosTabProps) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')

  const load = useCallback(async () => {
    setTodos(await getAllTodos())
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshToken])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return todos
    return todos.filter((t) => t.text.toLowerCase().includes(q))
  }, [todos, query])

  const pending = filtered.filter((t) => !t.completed)
  const done = filtered.filter((t) => t.completed)

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    await addTodo(text)
    setText('')
    await load()
  }

  const handleToggle = async (id: string) => {
    await toggleTodoComplete(id)
    await load()
  }

  const handleDelete = async (id: string) => {
    await deleteTodo(id)
    await load()
  }

  const handlePin = async (id: string) => {
    await toggleTodoPin(id)
    await load()
  }

  if (loading) {
    return <div className="empty-state">Loading todos…</div>
  }

  const renderTodo = (todo: Todo) => (
    <li key={todo.id} className={`item-card todo-item ${todo.pinned ? 'is-pinned' : ''}`}>
      <label className="todo-label">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => handleToggle(todo.id)}
        />
        <span className={todo.completed ? 'completed' : ''}>{todo.text}</span>
      </label>
      <div className="item-actions">
        <PinButton pinned={todo.pinned} onToggle={() => handlePin(todo.id)} />
        <button
          type="button"
          className="btn-icon delete-btn"
          onClick={() => handleDelete(todo.id)}
          aria-label="Delete"
          title="Delete"
        >
          🗑
        </button>
      </div>
    </li>
  )

  return (
    <div className="tab-panel">
      <form className="add-form inline" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Add a task…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn primary">
          +
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {query ? 'No matching tasks.' : 'No tasks yet. Add one above!'}
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <section>
              <h3 className="section-label">To do ({pending.length})</h3>
              <ul className="item-list">{pending.map(renderTodo)}</ul>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <h3 className="section-label">Done ({done.length})</h3>
              <ul className="item-list done-list">{done.map(renderTodo)}</ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
