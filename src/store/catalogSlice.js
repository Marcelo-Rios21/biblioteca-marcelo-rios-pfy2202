import {
  createAsyncThunk,
  createSlice,
} from '@reduxjs/toolkit'

export const fetchGenres = createAsyncThunk(
  'catalog/fetchGenres',

  async (_, { extra, signal }) =>
    extra.libraryApi.getGenres({ signal }),

  {
    condition: (_, { getState }) =>
      getState().catalog.genresStatus !== 'loading',
  },
)

export const fetchBooks = createAsyncThunk(
  'catalog/fetchBooks',

  async (_, { extra, getState, signal }) => {
    const {
      genreId,
      availableOnly,
    } = getState().catalog

    return extra.libraryApi.getBooks(
      { genreId, availableOnly },
      { signal },
    )
  },

  {
    condition: (_, { getState }) => {
      const catalog = getState().catalog

      return Boolean(catalog.genreId) &&
        catalog.booksStatus !== 'loading'
    },
  },
)

const initialState = {
  genres: [],
  genreId: null,
  availableOnly: false,
  books: [],

  genresStatus: 'idle',
  genresError: null,

  booksStatus: 'idle',
  booksError: null,
  booksRequestId: null,
}

function resetBooks(state) {
  state.books = []
  state.booksStatus = 'idle'
  state.booksError = null
  state.booksRequestId = null
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,

  reducers: {
    setGenre(state, action) {
      if (state.genreId !== action.payload) {
        state.genreId = action.payload
        resetBooks(state)
      }
    },

    setAvailableOnly(state, action) {
      const value = Boolean(action.payload)

      if (state.availableOnly !== value) {
        state.availableOnly = value
        resetBooks(state)
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchGenres.pending, (state) => {
        state.genresStatus = 'loading'
        state.genresError = null
      })

      .addCase(fetchGenres.fulfilled, (state, action) => {
        state.genresStatus = 'succeeded'
        state.genres = action.payload

        if (!state.genres.some(
          (genre) => genre.id === state.genreId,
        )) {
          state.genreId = state.genres[0]?.id ?? null
          resetBooks(state)
        }
      })

      .addCase(fetchGenres.rejected, (state, action) => {
        state.genresStatus = 'failed'
        state.genresError = action.error.message
      })

      .addCase(fetchBooks.pending, (state, action) => {
        state.booksStatus = 'loading'
        state.booksError = null
        state.booksRequestId = action.meta.requestId
      })

      .addCase(fetchBooks.fulfilled, (state, action) => {
        if (state.booksRequestId !== action.meta.requestId) {
          return
        }

        state.booksStatus = 'succeeded'
        state.books = action.payload
        state.booksRequestId = null
      })

      .addCase(fetchBooks.rejected, (state, action) => {
        if (state.booksRequestId !== action.meta.requestId) {
          return
        }

        state.booksStatus = 'failed'
        state.booksError = action.error.message
        state.books = []
        state.booksRequestId = null
      })
  },
})

export const {
  setGenre,
  setAvailableOnly,
} = catalogSlice.actions

export default catalogSlice.reducer