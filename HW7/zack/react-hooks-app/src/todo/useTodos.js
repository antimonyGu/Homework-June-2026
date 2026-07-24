import { useEffect, useMemo, useReducer, useState } from 'react'
import { todoReducer } from './todoReducer'

const STORAGE_KEY = 'todo-list'

// Lazy initializer: load persisted todos on first render only.
function init() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

/**
 * Custom hook that encapsulates all todo state + behavior:
 * add / edit / delete / toggle, filtering, counts, and persistence.
 * Components stay presentational and just call these handlers.
 */
export function useTodos() {
  const [todos, dispatch] = useReducer(todoReducer, undefined, init)
  const [filter, setFilter] = useState('all') // all | active | completed

  // Persist to localStorage whenever the list changes.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // Ignore storage errors.
    }
  }, [todos])

  const addTodo = (text) => dispatch({ type: 'ADD', text })
  const deleteTodo = (id) => dispatch({ type: 'DELETE', id })
  const toggleTodo = (id) => dispatch({ type: 'TOGGLE', id })
  const editTodo = (id, text) => dispatch({ type: 'EDIT', id, text })
  const clearCompleted = () => dispatch({ type: 'CLEAR_COMPLETED' })

  const visibleTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter((t) => !t.completed)
      case 'completed':
        return todos.filter((t) => t.completed)
      default:
        return todos
    }
  }, [todos, filter])

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos],
  )

  return {
    todos,
    visibleTodos,
    filter,
    setFilter,
    remainingCount,
    addTodo,
    deleteTodo,
    toggleTodo,
    editTodo,
    clearCompleted,
  }
}
