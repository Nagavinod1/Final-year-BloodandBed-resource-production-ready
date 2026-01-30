import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const fetchBloodInventory = createAsyncThunk(
  'blood/fetchInventory',
  async (hospitalId) => {
    const response = await api.get(`/blood/inventory/${hospitalId}`)
    return response.data
  }
)

const bloodSlice = createSlice({
  name: 'blood',
  initialState: {
    inventory: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    inventoryUpdated: (state, action) => {
      state.inventory = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBloodInventory.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchBloodInventory.fulfilled, (state, action) => {
        state.isLoading = false
        state.inventory = action.payload
      })
      .addCase(fetchBloodInventory.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

export const { inventoryUpdated } = bloodSlice.actions
export default bloodSlice.reducer