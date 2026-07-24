import { useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { increment, decrement, setValue, selectCount } from '../store/counterSlice'
import ConnectedControls from './ConnectedControls'

const STORAGE_KEY = 'hw9-counter-value'

function Counter() {
  // useSelector subscribes to the store and re-renders on change (requirement 4).
  const count = useSelector(selectCount)
  // useDispatch returns the store's dispatch function (requirement 6).
  const dispatch = useDispatch()

  // Extra credit: restore the cached value at MOUNTING phase (not at the
  // store's initial value), and write the latest value back at UNMOUNTING.
  // The ref keeps the current count readable inside the cleanup without
  // re-running the effect on every change.
  const latestCount = useRef(count)
  latestCount.current = count

  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (cached !== null && !Number.isNaN(Number(cached))) {
      dispatch(setValue(Number(cached)))
    }

    const save = () => localStorage.setItem(STORAGE_KEY, String(latestCount.current))
    // Also save when the tab is closed, since unmount cleanup does not run then.
    window.addEventListener('beforeunload', save)
    return () => {
      save()
      window.removeEventListener('beforeunload', save)
    }
  }, [dispatch])

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <section className="rounded-2xl bg-white p-8 text-center shadow">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-400">
          Current value (via useSelector)
        </p>
        <p className="mt-2 text-6xl font-extrabold tabular-nums text-slate-800">
          {count}
        </p>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          useDispatch hooks
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => dispatch(increment())}
            className="flex-1 rounded-xl bg-emerald-600 py-2 font-semibold text-white shadow transition hover:bg-emerald-500 active:scale-95"
          >
            + Increment
          </button>
          <button
            type="button"
            onClick={() => dispatch(decrement())}
            className="flex-1 rounded-xl bg-amber-500 py-2 font-semibold text-white shadow transition hover:bg-amber-400 active:scale-95"
          >
            − Decrement
          </button>
        </div>
      </section>

      <ConnectedControls />
    </div>
  )
}

export default Counter
