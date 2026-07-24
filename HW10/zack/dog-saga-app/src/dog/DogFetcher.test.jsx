import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createAppStore } from '../store/store'
import DogFetcher from './DogFetcher'
import { fetchRandomDog } from './dogApi'

// Mock only the HTTP layer; the real store, reducer and saga all run.
vi.mock('./dogApi', () => ({
  fetchRandomDog: vi.fn(),
}))

const DOG_URL = 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg'
const OTHER_DOG_URL = 'https://images.dog.ceo/breeds/pug/n02110958_1975.jpg'

function renderWithStore() {
  return render(
    <Provider store={createAppStore()}>
      <DogFetcher />
    </Provider>,
  )
}

beforeEach(() => {
  vi.mocked(fetchRandomDog).mockReset()
})

describe('DogFetcher', () => {
  it('fetches a dog on mount and renders it from the store', async () => {
    vi.mocked(fetchRandomDog).mockResolvedValue(DOG_URL)

    renderWithStore()

    const img = await screen.findByAltText('A random dog')
    expect(img).toHaveAttribute('src', DOG_URL)
    expect(fetchRandomDog).toHaveBeenCalled()
  })

  it('shows the loading spinner while the request is in flight', async () => {
    let resolveFetch
    vi.mocked(fetchRandomDog).mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve
      }),
    )

    renderWithStore()

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()

    resolveFetch(DOG_URL)
    await screen.findByAltText('A random dog')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('fetches a new dog when "Get Another Dog" is clicked', async () => {
    vi.mocked(fetchRandomDog)
      .mockResolvedValueOnce(DOG_URL)
      .mockResolvedValueOnce(OTHER_DOG_URL)

    renderWithStore()
    await screen.findByAltText('A random dog')

    await userEvent.click(screen.getByRole('button', { name: /get another dog/i }))

    const img = await screen.findByAltText('A random dog')
    expect(img).toHaveAttribute('src', OTHER_DOG_URL)
  })

  it('renders the error from the store when the API fails', async () => {
    vi.mocked(fetchRandomDog).mockRejectedValue(
      new Error('Request failed with status 500'),
    )

    renderWithStore()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load the dog.')
    expect(alert).toHaveTextContent('Request failed with status 500')
  })
})
