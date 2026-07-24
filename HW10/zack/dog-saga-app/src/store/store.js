import { configureStore } from '@reduxjs/toolkit'
import createSagaMiddleware from 'redux-saga'
import dogReducer from '../dog/dogSlice'
import rootSaga from '../dog/dogSaga'

/**
 * Factory so tests can build a fresh, fully-wired store (reducer + saga
 * middleware) per test instead of sharing module-level state.
 */
export function createAppStore() {
  const sagaMiddleware = createSagaMiddleware()

  const store = configureStore({
    reducer: { dog: dogReducer },
    // Sagas replace thunk as the async strategy in this app.
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
  })

  // The middleware must be attached to the store before `run` is called.
  sagaMiddleware.run(rootSaga)
  return store
}

export const store = createAppStore()
