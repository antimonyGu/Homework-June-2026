import { describe, it } from 'vitest'
import { testSaga } from 'redux-saga-test-plan'
import { takeLatest } from 'redux-saga/effects'
import { fetchDogWorker, watchFetchDog } from './dogSaga'
import { fetchRandomDog } from './dogApi'
import {
  fetchDogRequested,
  fetchDogSucceeded,
  fetchDogFailed,
  selectDogImage,
} from './dogSlice'

const DOG_URL = 'https://images.dog.ceo/breeds/terrier-norfolk/n02094114_3240.jpg'
const OTHER_DOG_URL = 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg'

describe('watchFetchDog', () => {
  it('listens for fetchDogRequested with takeLatest', () => {
    testSaga(watchFetchDog)
      .next()
      .is(takeLatest(fetchDogRequested.type, fetchDogWorker))
      .next()
      .isDone()
  })
})

describe('fetchDogWorker', () => {
  it('selects the previous image, calls the API and puts success', () => {
    testSaga(fetchDogWorker)
      .next()
      .select(selectDogImage)
      .next('') // no previous image yet
      .call(fetchRandomDog)
      .next(DOG_URL) // API resolves
      .put(fetchDogSucceeded(DOG_URL))
      .next()
      .isDone()
  })

  it('re-rolls once when the API returns the same image again', () => {
    testSaga(fetchDogWorker)
      .next()
      .select(selectDogImage)
      .next(DOG_URL) // previous image in the store
      .call(fetchRandomDog)
      .next(DOG_URL) // API returns the same URL → saga retries
      .call(fetchRandomDog)
      .next(OTHER_DOG_URL)
      .put(fetchDogSucceeded(OTHER_DOG_URL))
      .next()
      .isDone()
  })

  it('puts failure with the error message when the API throws', () => {
    testSaga(fetchDogWorker)
      .next()
      .select(selectDogImage)
      .next('')
      .call(fetchRandomDog)
      .throw(new Error('Request failed with status 500'))
      .put(fetchDogFailed('Request failed with status 500'))
      .next()
      .isDone()
  })
})
