import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchDogRequested,
  selectDogImage,
  selectDogLoading,
  selectDogError,
  selectFetchCount,
} from './dogSlice'

/**
 * Purely presentational + dispatch: all data (image, loading, error) comes
 * from the redux store via selectors, and the only thing this component does
 * is dispatch `fetchDogRequested` — the saga middleware handles the rest.
 */
export default function DogFetcher() {
  const dispatch = useDispatch()
  const imageUrl = useSelector(selectDogImage)
  const loading = useSelector(selectDogLoading)
  const error = useSelector(selectDogError)
  const fetchCount = useSelector(selectFetchCount)

  // Fetch a dog on first mount.
  useEffect(() => {
    dispatch(fetchDogRequested())
  }, [dispatch])

  return (
    <section className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">🐶 Random Dog</h2>
        {fetchCount > 0 && (
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
            {fetchCount} fetched
          </span>
        )}
      </div>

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
        onClick={() => dispatch(fetchDogRequested())}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow transition hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Loading…' : 'Get Another Dog'}
      </button>
    </section>
  )
}
