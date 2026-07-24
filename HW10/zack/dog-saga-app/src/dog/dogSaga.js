import { all, call, put, select, takeLatest } from 'redux-saga/effects'
import { fetchRandomDog } from './dogApi'
import {
  fetchDogRequested,
  fetchDogSucceeded,
  fetchDogFailed,
  selectDogImage,
} from './dogSlice'

/**
 * Worker saga: performs the actual API request.
 *
 * - `select` reads the current image from the store so we can re-roll once if
 *   the API happens to return the same picture again.
 * - `call` invokes the async function (yielded as a plain effect object, which
 *   is what makes sagas easy to unit test with `testSaga`).
 * - `put` dispatches the follow-up success/failure actions.
 */
export function* fetchDogWorker() {
  try {
    const previousUrl = yield select(selectDogImage)
    let url = yield call(fetchRandomDog)
    if (url === previousUrl) {
      url = yield call(fetchRandomDog)
    }
    yield put(fetchDogSucceeded(url))
  } catch (error) {
    yield put(fetchDogFailed(error.message || 'Failed to fetch a dog image'))
  }
}

/**
 * Watcher saga: `takeLatest` cancels any in-flight fetch when a new request
 * comes in, so mashing "Get Another Dog" only ever resolves the last click.
 */
export function* watchFetchDog() {
  yield takeLatest(fetchDogRequested.type, fetchDogWorker)
}

export default function* rootSaga() {
  yield all([watchFetchDog()])
}
