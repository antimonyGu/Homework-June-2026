import { useCallback, useEffect, useState } from 'react'
import { fetchRandomDog } from './dogApi'

export default function DogViewer() {
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadDog = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const url = await fetchRandomDog()
      setImageUrl(url)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch a dog on first mount.
  useEffect(() => {
    loadDog()
  }, [loadDog])

  return (
    <section className="mx-auto max-w-xl">
      <h2 className="mb-4 text-2xl font-bold text-slate-800">🐶 Random Dog</h2>

      <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-inner">
        {loading && (
          <div className="flex flex-col items-center gap-3 text-slate-500">
            <span
              className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-indigo-500"
              role="status"
              aria-label="Loading dog image"
            />
            <span>Fetching a good boy…</span>
          </div>
        )}

        {!loading && error && (
          <div className="px-6 text-center text-red-600" role="alert">
            <p className="font-semibold">Failed to load the dog.</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && imageUrl && (
          <img
            src={imageUrl}
            alt="A random dog"
            className="h-80 w-full object-cover"
          />
        )}
      </div>

      <button
        type="button"
        onClick={loadDog}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow transition hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Loading…' : 'Get Another Dog'}
      </button>
    </section>
  )
}
