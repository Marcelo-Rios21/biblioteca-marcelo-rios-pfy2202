import { configureStore } from '@reduxjs/toolkit'

import catalogReducer from './catalogSlice.js'
import usersReducer from './usersSlice.js'
import { libraryApi } from '../api/libraryApi.js'

export function createLibraryStore(api = libraryApi) {
  return configureStore({
    reducer: {
      catalog: catalogReducer,
      users: usersReducer,
    },

    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: {
            libraryApi: api,
          },
        },
      }),
  })
}

export const store = createLibraryStore()