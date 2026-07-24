import { useState } from 'react'
import DogViewer from './dog/DogViewer'
import TodoApp from './todo/TodoApp'

const TABS = [
  { key: 'dog', label: '🐶 Random Dog' },
  { key: 'todo', label: '📝 Todo List' },
]

function App() {
  const [tab, setTab] = useState('dog')

  return (
    <div className="min-h-screen bg-slate-100 py-10 text-slate-900">
      <header className="mx-auto mb-8 max-w-xl px-4">
        <h1 className="text-center text-3xl font-extrabold text-slate-800">
          HW7 · React Hooks
        </h1>
        <nav
          className="mt-6 flex justify-center gap-2"
          aria-label="App sections"
        >
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              aria-pressed={tab === key}
              className={`rounded-full px-5 py-2 font-medium transition ${
                tab === key
                  ? 'bg-indigo-600 text-white shadow'
                  : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="px-4">
        {tab === 'dog' ? <DogViewer /> : <TodoApp />}
      </main>
    </div>
  )
}

export default App
