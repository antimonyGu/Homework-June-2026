import axios from 'axios'

/**
 * Factory design pattern for building API clients.
 *
 * `createApiClient` is a factory: it hides the details of how an axios
 * instance is configured (base URL, timeout, interceptors) and hands back a
 * small, purpose-built object. Callers depend on the returned interface, not on
 * axios itself, which keeps the transport swappable and easy to mock in tests.
 */
export function createApiClient({ baseURL, timeout = 8000 } = {}) {
  const instance = axios.create({ baseURL, timeout })

  // Normalize errors so consumers get a predictable message shape.
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status
      const reason = status
        ? `Request failed with status ${status}`
        : error.message || 'Network error'
      return Promise.reject(new Error(reason))
    },
  )

  return {
    get: (url, config) => instance.get(url, config).then((res) => res.data),
  }
}

// A single shared client for the dog.ceo API.
const dogClient = createApiClient({ baseURL: 'https://dog.ceo/api' })

/**
 * Fetch a random dog image URL.
 * @returns {Promise<string>} the image URL from the API response
 */
export async function fetchRandomDog() {
  const data = await dogClient.get('/breeds/image/random')
  if (data?.status !== 'success' || !data?.message) {
    throw new Error('Unexpected response from the dog API')
  }
  return data.message
}
