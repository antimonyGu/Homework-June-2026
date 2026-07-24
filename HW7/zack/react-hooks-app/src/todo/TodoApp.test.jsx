import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoApp from './TodoApp'

beforeEach(() => {
  window.localStorage.clear()
})

describe('TodoApp', () => {
  it('adds a todo and clears the input', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    const input = screen.getByLabelText('New todo')
    await user.type(input, 'Buy milk')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('shows an error and does not add whitespace-only todos', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    await user.type(screen.getByLabelText('New todo'), '   ')
    // Add button is disabled for empty input, so trigger via Enter.
    await user.keyboard('{Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent(/enter a todo/i)
  })

  it('toggles completed state', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    await user.type(screen.getByLabelText('New todo'), 'Task 1{Enter}')
    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)
    expect(checkbox).toBeChecked()
    expect(screen.getByText('Task 1')).toHaveClass('line-through')
  })

  it('edits a todo with Enter and cancels with Esc', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    await user.type(screen.getByLabelText('New todo'), 'Old text{Enter}')
    await user.click(screen.getByRole('button', { name: /edit "old text"/i }))

    const editInput = screen.getByLabelText('Edit todo')
    await user.clear(editInput)
    await user.type(editInput, 'New text{Enter}')
    expect(screen.getByText('New text')).toBeInTheDocument()

    // Edit again then cancel with Esc.
    await user.click(screen.getByRole('button', { name: /edit "new text"/i }))
    const editAgain = screen.getByLabelText('Edit todo')
    await user.clear(editAgain)
    await user.type(editAgain, 'discard{Escape}')
    expect(screen.getByText('New text')).toBeInTheDocument()
    expect(screen.queryByText('discard')).not.toBeInTheDocument()
  })

  it('filters todos and shows remaining count', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    await user.type(screen.getByLabelText('New todo'), 'A{Enter}')
    await user.type(screen.getByLabelText('New todo'), 'B{Enter}')

    // Complete the first checkbox (todo "B" is on top).
    const checkboxes = screen.getAllByRole('checkbox')
    await user.click(checkboxes[0])

    expect(screen.getByText(/1 item left/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Completed' }))
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
  })

  it('persists todos to localStorage', async () => {
    const user = userEvent.setup()
    render(<TodoApp />)

    await user.type(screen.getByLabelText('New todo'), 'Persisted{Enter}')

    const stored = JSON.parse(window.localStorage.getItem('todo-list'))
    expect(stored).toHaveLength(1)
    expect(stored[0].text).toBe('Persisted')
  })
})
