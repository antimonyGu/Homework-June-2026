/**
 * Reducer for the todo list. Keeping all list mutations here (instead of
 * scattered `setState` calls) makes the state transitions explicit and easy to
 * unit test.
 *
 * A todo has the shape:
 *   { id: string, text: string, completed: boolean, updatedAt: number }
 */

export function createTodo(text) {
  return {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text: text.trim(),
    completed: false,
    updatedAt: Date.now(),
  }
}

export function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const text = action.text.trim()
      if (!text) return state
      // New todo goes to the top of the list.
      return [createTodo(text), ...state]
    }

    case 'DELETE':
      return state.filter((todo) => todo.id !== action.id)

    case 'TOGGLE':
      return state.map((todo) =>
        todo.id === action.id
          ? { ...todo, completed: !todo.completed, updatedAt: Date.now() }
          : todo,
      )

    case 'EDIT': {
      const text = action.text.trim()
      if (!text) return state
      return state.map((todo) =>
        todo.id === action.id
          ? { ...todo, text, updatedAt: Date.now() }
          : todo,
      )
    }

    case 'CLEAR_COMPLETED':
      return state.filter((todo) => !todo.completed)

    default:
      return state
  }
}
