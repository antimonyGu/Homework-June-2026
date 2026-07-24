import { useState } from 'react'
import Counter from './counter/Counter'

function App() {
  // Toggling this unmounts <Counter/>, which demonstrates the extra credit:
  // the current value is written to localStorage in the unmount cleanup and
  // restored from localStorage the next time the component mounts.
  const [showCounter, setShowCounter] = useState(true)

  return (
    <div className="min-h-screen bg-slate-100 py-10 text-slate-900">
      <header className="mx-auto mb-8 max-w-md px-4 text-center">
        <h1 className="text-3xl font-extrabold text-slate-800">
          HW9 · Redux Counter
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Redux Toolkit · react-redux hooks · connect()
        </p>
        <button
          type="button"
          onClick={() => setShowCounter((s) => !s)}
          className="mt-4 rounded-full bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow transition hover:bg-slate-200"
        >
          {showCounter ? 'Unmount counter (saves to localStorage)' : 'Mount counter (restores from localStorage)'}
        </button>
      </header>

      <main className="px-4">{showCounter && <Counter />}</main>
    </div>
  )
}

export default App
