import { createSlice } from '@reduxjs/toolkit'

// Reducer initializes the value in the store (requirement 2).
const initialState = {
  value: 0,
}

// createSlice generates the action types ('counter/increment', ...),
// the action creators (increment(), decrement(), setValue(n)) and the
// reducer in one place (requirement 3).
const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    increment(state) {
      state.value += 1
    },
    decrement(state) {
      state.value -= 1
    },
    // Used by the extra credit to restore the cached value from
    // localStorage at mounting phase (NOT at store initialization).
    setValue(state, action) {
      state.value = action.payload
    },
  },
})

export const { increment, decrement, setValue } = counterSlice.actions
export const selectCount = (state) => state.counter.value
export default counterSlice.reducer
