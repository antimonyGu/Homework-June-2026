import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  imageUrl: '',
  loading: false,
  error: '',
  fetchCount: 0,
}

/**
 * The slice only describes *synchronous* state transitions. All async work
 * (the axios request) lives in the saga middleware; components just dispatch
 * `fetchDogRequested` and the saga drives the succeeded/failed follow-ups.
 */
const dogSlice = createSlice({
  name: 'dog',
  initialState,
  reducers: {
    fetchDogRequested(state) {
      state.loading = true
      state.error = ''
    },
    fetchDogSucceeded(state, action) {
      state.loading = false
      state.imageUrl = action.payload
      state.fetchCount += 1
    },
    fetchDogFailed(state, action) {
      state.loading = false
      state.error = action.payload
    },
  },
})

export const { fetchDogRequested, fetchDogSucceeded, fetchDogFailed } =
  dogSlice.actions
export default dogSlice.reducer

// Selectors — components read the store exclusively through these.
export const selectDogImage = (state) => state.dog.imageUrl
export const selectDogLoading = (state) => state.dog.loading
export const selectDogError = (state) => state.dog.error
export const selectFetchCount = (state) => state.dog.fetchCount
