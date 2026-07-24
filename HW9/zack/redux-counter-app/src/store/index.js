import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'

// configureStore wires the root reducer, adds redux-thunk and the
// Redux DevTools extension by default (requirement 1 & 2).
export const store = configureStore({
  reducer: {
    counter: counterReducer,
  },
})
