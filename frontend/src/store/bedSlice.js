import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const fetchAvailableBeds = createAsyncThunk(
  'beds/fetchAvailable',
  async (filters = {}) => {
    const response = await api.get('/beds/available', { params: filters })
    return response.data
  }
)

export const updateBedStatus = createAsyncThunk(
  'beds/updateStatus',
  async ({ bedId, status, patient }) => {
    const response = await api.put(`/beds/${bedId}`, { status, patient })
    return response.data
  }
)

const bedSlice = createSlice({
  name: 'beds',
  initialState: {
    availableBeds: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    bedUpdated: (state, action) => {
      const index = state.availableBeds.findIndex(bed => bed._id === action.payload._id)
      if (index !== -1) {
        if (action.payload.status === 'available') {
          state.availableBeds[index] = action.payload
        } else {
          state.availableBeds.splice(index, 1)
        }
      } else if (action.payload.status === 'available') {
        state.availableBeds.push(action.payload)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAvailableBeds.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchAvailableBeds.fulfilled, (state, action) => {
        state.isLoading = false
        state.availableBeds = action.payload
      })
      .addCase(fetchAvailableBeds.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

export const { bedUpdated } = bedSlice.actions
export default bedSlice.reducer