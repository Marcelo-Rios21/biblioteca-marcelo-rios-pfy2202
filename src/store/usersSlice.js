import {
  createAsyncThunk,
  createSlice,
} from '@reduxjs/toolkit'

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',

  async (_, { extra, signal }) =>
    extra.libraryApi.getUsers({ signal }),

  {
    condition: (_, { getState }) =>
      getState().users.status !== 'loading',
  },
)

export const fetchUserDetail = createAsyncThunk(
  'users/fetchUserDetail',

  async (userId, { extra, signal }) =>
    extra.libraryApi.getUser(userId, { signal }),

  {
    condition: (userId, { getState }) => {
      const users = getState().users

      return !(
        users.detailStatus === 'loading' &&
        users.detailId === userId
      )
    },
  },
)

const initialState = {
  items: [],
  status: 'idle',
  error: null,

  detail: null,
  detailId: null,
  detailStatus: 'idle',
  detailError: null,
  detailRequestId: null,
}

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder

      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })

      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })

      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
        state.items = []
      })

      .addCase(fetchUserDetail.pending, (state, action) => {
        state.detailStatus = 'loading'
        state.detailId = action.meta.arg
        state.detail = null
        state.detailError = null
        state.detailRequestId = action.meta.requestId
      })

      .addCase(fetchUserDetail.fulfilled, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) {
          return
        }

        state.detailStatus = 'succeeded'
        state.detail = action.payload
        state.detailRequestId = null
      })

      .addCase(fetchUserDetail.rejected, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) {
          return
        }

        state.detailStatus = 'failed'
        state.detailError = action.error.message
        state.detail = null
        state.detailRequestId = null
      })
  },
})

export default usersSlice.reducer