import axios from 'axios'

const dogClient = axios.create({
  baseURL: 'https://dog.ceo/api',
  timeout: 8000,
})

/**
 * Fetch a random dog image URL.
 * Errors are normalized to a single, human-readable Error message so the
 * saga can store `error.message` directly in redux state.
 * @returns {Promise<string>} the image URL from the API response
 */
export async function fetchRandomDog() {
  let data
  try {
    ;({ data } = await dogClient.get('/breeds/image/random'))
  } catch (error) {
    const status = error.response?.status
    throw new Error(
      status
        ? `Request failed with status ${status}`
        : error.message || 'Network error',
    )
  }
  if (data?.status !== 'success' || !data?.message) {
    throw new Error('Unexpected response from the dog API')
  }
  return data.message
}
