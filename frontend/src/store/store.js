import { configureStore } from '@reduxjs/toolkit'
import authSlice from './authSlice'
import bedSlice from './bedSlice'
import bloodSlice from './bloodSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    beds: bedSlice,
    blood: bloodSlice,
  },
})