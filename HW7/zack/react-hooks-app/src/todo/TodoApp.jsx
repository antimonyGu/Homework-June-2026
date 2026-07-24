import { useState } from 'react'
import { useTodos } from './useTodos'
import TodoItem from './TodoItem'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

export default function TodoApp() {
  const {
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
  } = useTodos()

  const [inputValue, setInputValue] = useState('')
  const [error, setError] = useState('')

  const handleAdd = () => {
    if (!inputValue.trim()) {
      setError('Please enter a todo before adding.')
      return
    }
    addTodo(inputValue)
    setInputValue('')
    setError('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <section className="mx-auto max-w-xl">
      <h2 className="mb-4 text-2xl font-bold text-slate-800">📝 Todo List</h2>

      {/* Add form */}
      <div className="flex gap-2">
        <input
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value)
            if (error) setError('')
          }}
          onKeyDown={handleKeyDown}
          placeholder="What needs to be done?"
          aria-label="New todo"
          aria-invalid={Boolean(error)}
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2 focus:ring-2 focus:ring-indigo-300 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!inputValue.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {/* Filters + count */}
      {todos.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" role="group" aria-label="Filter todos">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className={`rounded-lg px-3 py-1 text-sm font-medium transition ${
                  filter === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-sm text-slate-500">
            {remainingCount} {remainingCount === 1 ? 'item' : 'items'} left
          </span>
        </div>
      )}

      {/* List */}
      <ul className="mt-4 flex flex-col gap-2">
        {visibleTodos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="mt-8 text-center text-slate-400">
          No todos yet. Add your first one above!
        </p>
      )}

      {visibleTodos.length === 0 && todos.length > 0 && (
        <p className="mt-8 text-center text-slate-400">
          No {filter} todos.
        </p>
      )}

      {todos.some((t) => t.completed) && (
        <button
          type="button"
          onClick={clearCompleted}
          className="mt-5 text-sm text-slate-500 underline hover:text-slate-700"
        >
          Clear completed
        </button>
      )}
    </section>
  )
}
