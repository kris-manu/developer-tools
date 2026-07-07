import type { Todo } from '../types'
import { generateId } from '../lib/id'

const TODOS_KEY = 'todos'

function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    return b.createdAt - a.createdAt
  })
}

export async function getAllTodos(): Promise<Todo[]> {
  const result = await chrome.storage.local.get(TODOS_KEY)
  const todos = (result[TODOS_KEY] as Todo[] | undefined) ?? []
  return sortTodos(todos)
}

async function saveTodos(todos: Todo[]): Promise<void> {
  await chrome.storage.local.set({ [TODOS_KEY]: todos })
}

export async function addTodo(text: string): Promise<Todo> {
  const todo: Todo = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
    pinned: false,
  }
  const todos = await getAllTodos()
  todos.unshift(todo)
  await saveTodos(todos)
  return todo
}

export async function updateTodo(todo: Todo): Promise<void> {
  const todos = await getAllTodos()
  const index = todos.findIndex((t) => t.id === todo.id)
  if (index === -1) throw new Error('Todo not found')
  todos[index] = todo
  await saveTodos(todos)
}

export async function deleteTodo(id: string): Promise<void> {
  const todos = await getAllTodos()
  await saveTodos(todos.filter((t) => t.id !== id))
}

export async function toggleTodoPin(id: string): Promise<void> {
  const todos = await getAllTodos()
  const todo = todos.find((t) => t.id === id)
  if (!todo) throw new Error('Todo not found')
  todo.pinned = !todo.pinned
  await saveTodos(todos)
}

export async function replaceAllTodos(todos: Todo[]): Promise<void> {
  await saveTodos(todos)
}

export async function toggleTodoComplete(id: string): Promise<void> {
  const todos = await getAllTodos()
  const todo = todos.find((t) => t.id === id)
  if (!todo) throw new Error('Todo not found')
  todo.completed = !todo.completed
  await saveTodos(todos)
}
