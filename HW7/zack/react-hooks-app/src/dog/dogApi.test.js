import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import { createApiClient, fetchRandomDog } from './dogApi'

const { mockGet, mockUse } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockUse: vi.fn(),
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: mockGet,
      interceptors: { response: { use: mockUse } },
    })),
  },
}))

beforeEach(() => {
  mockGet.mockReset()
})

describe('createApiClient', () => {
  it('creates an axios instance with the given baseURL and default timeout', () => {
    createApiClient({ baseURL: 'https://example.com' })

    expect(axios.create).toHaveBeenCalledWith({
      baseURL: 'https://example.com',
      timeout: 8000,
    })
  })

  it('unwraps response data on get', async () => {
    const client = createApiClient({ baseURL: 'https://example.com' })
    mockGet.mockResolvedValue({ data: { hello: 'world' } })

    await expect(client.get('/path')).resolves.toEqual({ hello: 'world' })
    expect(mockGet).toHaveBeenCalledWith('/path', undefined)
  })

  it('passes the response through the success interceptor unchanged', () => {
    mockUse.mockClear()
    createApiClient()
    const [onSuccess] = mockUse.mock.calls[0]

    const response = { data: 1 }
    expect(onSuccess(response)).toBe(response)
  })

  it('normalizes HTTP errors to a status message', async () => {
    mockUse.mockClear()
    createApiClient()
    const [, onError] = mockUse.mock.calls[0]

    await expect(onError({ response: { status: 404 } })).rejects.toThrow(
      'Request failed with status 404',
    )
  })

  it('falls back to the original error message when there is no response', async () => {
    mockUse.mockClear()
    createApiClient()
    const [, onError] = mockUse.mock.calls[0]

    await expect(onError({ message: 'timeout of 8000ms exceeded' })).rejects.toThrow(
      'timeout of 8000ms exceeded',
    )
  })

  it('falls back to "Network error" when the error has no message', async () => {
    mockUse.mockClear()
    createApiClient()
    const [, onError] = mockUse.mock.calls[0]

    await expect(onError({})).rejects.toThrow('Network error')
  })
})

describe('fetchRandomDog', () => {
  it('uses the shared dog.ceo client', () => {
    expect(axios.create).toHaveBeenCalledWith({
      baseURL: 'https://dog.ceo/api',
      timeout: 8000,
    })
  })

  it('returns the image URL on a successful response', async () => {
    mockGet.mockResolvedValue({
      data: { status: 'success', message: 'https://images.dog.ceo/breeds/husky/n1.jpg' },
    })

    await expect(fetchRandomDog()).resolves.toBe(
      'https://images.dog.ceo/breeds/husky/n1.jpg',
    )
    expect(mockGet).toHaveBeenCalledWith('/breeds/image/random', undefined)
  })

  it('throws when the API reports a non-success status', async () => {
    mockGet.mockResolvedValue({ data: { status: 'error', message: 'nope' } })

    await expect(fetchRandomDog()).rejects.toThrow('Unexpected response from the dog API')
  })

  it('throws when the response has no message', async () => {
    mockGet.mockResolvedValue({ data: { status: 'success' } })

    await expect(fetchRandomDog()).rejects.toThrow('Unexpected response from the dog API')
  })

  it('throws when the response body is missing entirely', async () => {
    mockGet.mockResolvedValue({ data: null })

    await expect(fetchRandomDog()).rejects.toThrow('Unexpected response from the dog API')
  })
})
