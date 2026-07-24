import { describe, expect, it } from 'vitest'
import reducer, {
  fetchDogRequested,
  fetchDogSucceeded,
  fetchDogFailed,
} from './dogSlice'

const DOG_URL = 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg'

describe('dog slice reducer', () => {
  it('sets loading and clears error on request', () => {
    const state = reducer(
      { imageUrl: '', loading: false, error: 'old error', fetchCount: 0 },
      fetchDogRequested(),
    )
    expect(state).toEqual({
      imageUrl: '',
      loading: true,
      error: '',
      fetchCount: 0,
    })
  })

  it('stores the image and bumps fetchCount on success', () => {
    const state = reducer(
      { imageUrl: '', loading: true, error: '', fetchCount: 2 },
      fetchDogSucceeded(DOG_URL),
    )
    expect(state).toEqual({
      imageUrl: DOG_URL,
      loading: false,
      error: '',
      fetchCount: 3,
    })
  })

  it('stores the error message on failure', () => {
    const state = reducer(
      { imageUrl: DOG_URL, loading: true, error: '', fetchCount: 3 },
      fetchDogFailed('Network error'),
    )
    expect(state).toEqual({
      imageUrl: DOG_URL,
      loading: false,
      error: 'Network error',
      fetchCount: 3,
    })
  })
})
