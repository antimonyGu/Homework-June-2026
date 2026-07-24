import { describe, it, expect } from 'vitest'
import { todoReducer, createTodo } from './todoReducer'

const sample = () => [
  { id: '1', text: 'first', completed: false, updatedAt: 1 },
  { id: '2', text: 'second', completed: true, updatedAt: 2 },
]

describe('todoReducer', () => {
  it('ADD prepends a new todo to the top', () => {
    const next = todoReducer(sample(), { type: 'ADD', text: 'third' })
    expect(next).toHaveLength(3)
    expect(next[0].text).toBe('third')
    expect(next[0].completed).toBe(false)
  })

  it('ADD trims whitespace and ignores empty text', () => {
    const trimmed = todoReducer([], { type: 'ADD', text: '  hi  ' })
    expect(trimmed[0].text).toBe('hi')

    const unchanged = todoReducer(sample(), { type: 'ADD', text: '   ' })
    expect(unchanged).toHaveLength(2)
  })

  it('DELETE removes the matching todo', () => {
    const next = todoReducer(sample(), { type: 'DELETE', id: '1' })
    expect(next).toHaveLength(1)
    expect(next[0].id).toBe('2')
  })

  it('TOGGLE flips completed for the matching todo only', () => {
    const next = todoReducer(sample(), { type: 'TOGGLE', id: '1' })
    expect(next[0].completed).toBe(true)
    expect(next[1].completed).toBe(true) // untouched
  })

  it('EDIT updates text and ignores empty edits', () => {
    const next = todoReducer(sample(), { type: 'EDIT', id: '1', text: 'edited' })
    expect(next[0].text).toBe('edited')

    const unchanged = todoReducer(sample(), { type: 'EDIT', id: '1', text: '  ' })
    expect(unchanged[0].text).toBe('first')
  })

  it('CLEAR_COMPLETED removes completed todos', () => {
    const next = todoReducer(sample(), { type: 'CLEAR_COMPLETED' })
    expect(next).toHaveLength(1)
    expect(next[0].completed).toBe(false)
  })

  it('createTodo produces a unique id and normalized shape', () => {
    const a = createTodo('  buy milk ')
    const b = createTodo('walk dog')
    expect(a.text).toBe('buy milk')
    expect(a.completed).toBe(false)
    expect(typeof a.id).toBe('string')
    expect(a.id).not.toBe(b.id)
  })
})
