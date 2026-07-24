import DogFetcher from './dog/DogFetcher'

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white px-4 py-10">
      <header className="mx-auto mb-8 max-w-xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          HW10 · Redux Saga
        </h1>
        <p className="mt-2 text-slate-500">
          Dog Image Fetcher — API calls run in saga middleware, state lives in
          the redux store.
        </p>
      </header>
      <main>
        <DogFetcher />
      </main>
    </div>
  )
}
