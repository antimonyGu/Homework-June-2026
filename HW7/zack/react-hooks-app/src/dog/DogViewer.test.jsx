import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DogViewer from './DogViewer'
import { fetchRandomDog } from './dogApi'

vi.mock('./dogApi', () => ({
  fetchRandomDog: vi.fn(),
}))

const DOG_URL = 'https://images.dog.ceo/breeds/husky/n1.jpg'
const OTHER_DOG_URL = 'https://images.dog.ceo/breeds/pug/n2.jpg'

beforeEach(() => {
  fetchRandomDog.mockReset()
})

describe('DogViewer', () => {
  it('fetches a dog on mount and shows a spinner while loading', async () => {
    let resolveFetch
    fetchRandomDog.mockReturnValue(new Promise((resolve) => (resolveFetch = resolve)))

    render(<DogViewer />)

    expect(fetchRandomDog).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status', { name: /loading dog image/i })).toBeInTheDocument()
    expect(screen.getByText('Fetching a good boy…')).toBeInTheDocument()

    // The button is disabled and relabeled while a fetch is in flight.
    const button = screen.getByRole('button', { name: 'Loading…' })
    expect(button).toBeDisabled()

    resolveFetch(DOG_URL)
    expect(await screen.findByRole('img', { name: 'A random dog' })).toBeInTheDocument()
  })

  it('renders the dog image after a successful fetch', async () => {
    fetchRandomDog.mockResolvedValue(DOG_URL)

    render(<DogViewer />)

    const img = await screen.findByRole('img', { name: 'A random dog' })
    expect(img).toHaveAttribute('src', DOG_URL)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Get Another Dog' })).toBeEnabled()
  })

  it('shows the error message when the fetch fails', async () => {
    fetchRandomDog.mockRejectedValue(new Error('Request failed with status 500'))

    render(<DogViewer />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load the dog.')
    expect(alert).toHaveTextContent('Request failed with status 500')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('falls back to a generic message when the error has none', async () => {
    fetchRandomDog.mockRejectedValue({})

    render(<DogViewer />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Something went wrong. Please try again.')
  })

  it('fetches a new dog when the button is clicked', async () => {
    const user = userEvent.setup()
    fetchRandomDog.mockResolvedValueOnce(DOG_URL).mockResolvedValueOnce(OTHER_DOG_URL)

    render(<DogViewer />)
    await screen.findByRole('img', { name: 'A random dog' })

    await user.click(screen.getByRole('button', { name: 'Get Another Dog' }))

    const img = await screen.findByRole('img', { name: 'A random dog' })
    expect(img).toHaveAttribute('src', OTHER_DOG_URL)
    expect(fetchRandomDog).toHaveBeenCalledTimes(2)
  })

  it('recovers from an error when the retry succeeds', async () => {
    const user = userEvent.setup()
    fetchRandomDog
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(DOG_URL)

    render(<DogViewer />)
    await screen.findByRole('alert')

    await user.click(screen.getByRole('button', { name: 'Get Another Dog' }))

    expect(await screen.findByRole('img', { name: 'A random dog' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
