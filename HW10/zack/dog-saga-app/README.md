# HW10 · Redux Saga Dog Fetcher

Random dog image fetcher (dog.ceo API) where the API request runs in
**redux-saga middleware** and all UI state (image URL, loading, error) lives in
the **redux store**.

## Flow

```
DogFetcher (mount / button click)
  └─ dispatch(fetchDogRequested)
       └─ watchFetchDog: takeLatest → fetchDogWorker
            ├─ select(selectDogImage)   read previous image from the store
            ├─ call(fetchRandomDog)     axios GET /breeds/image/random
            ├─ put(fetchDogSucceeded)   → store: imageUrl, loading=false
            └─ put(fetchDogFailed)      → store: error, loading=false
DogFetcher re-renders via useSelector selectors
```

- `src/dog/dogSlice.js` — reducer, actions, selectors (Redux Toolkit)
- `src/dog/dogSaga.js` — watcher (`takeLatest`) + worker (`select`/`call`/`put`)
- `src/dog/dogApi.js` — axios client with normalized error messages
- `src/store/store.js` — `configureStore` + saga middleware wiring
- `src/dog/DogFetcher.jsx` — functional component, Tailwind styling

## Scripts

```bash
npm install
npm run dev    # start dev server
npm test       # vitest: testSaga() unit tests, reducer tests, component tests
npm run build  # production build
```

Extra credit: `src/dog/dogSaga.test.js` uses `redux-saga-test-plan`'s
`testSaga()` to step through the worker's success, duplicate re-roll, and
failure paths effect-by-effect.
