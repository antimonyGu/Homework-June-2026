import { useEffect, useRef, useState } from 'react'

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  // Focus the input when entering edit mode.
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  const startEdit = () => {
    setDraft(todo.text)
    setError('')
    setIsEditing(true)
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setError('')
  }

  const saveEdit = () => {
    if (!draft.trim()) {
      setError('Todo cannot be empty.')
      return
    }
    onEdit(todo.id, draft)
    setIsEditing(false)
    setError('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') saveEdit()
    if (e.key === 'Escape') cancelEdit()
  }

  return (
    <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'active' : 'completed'}`}
        className="h-5 w-5 shrink-0 accent-indigo-600"
      />

      {isEditing ? (
        <div className="flex-1">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Edit todo"
            aria-invalid={Boolean(error)}
            className="w-full rounded-lg border border-indigo-300 px-2 py-1 focus:ring-2 focus:ring-indigo-300 focus:outline-none"
          />
          {error && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <span
          className={`flex-1 break-words ${
            todo.completed ? 'text-slate-400 line-through' : 'text-slate-800'
          }`}
        >
          {todo.text}
        </span>
      )}

      <div className="flex shrink-0 gap-2">
        {isEditing ? (
          <>
            <button
              type="button"
              onClick={saveEdit}
              className="rounded-lg bg-green-600 px-3 py-1 text-sm font-medium text-white hover:bg-green-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-lg bg-slate-200 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-300"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={startEdit}
              aria-label={`Edit "${todo.text}"`}
              className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Delete this todo?')) onDelete(todo.id)
              }}
              aria-label={`Delete "${todo.text}"`}
              className="rounded-lg bg-red-50 px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  )
}
