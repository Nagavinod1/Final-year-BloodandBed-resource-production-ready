import { io } from 'socket.io-client'
import { store } from '../store/store'
import { bedUpdated } from '../store/bedSlice'
import { inventoryUpdated } from '../store/bloodSlice'

let socket = null

export const initializeSocket = () => {
  socket = io('http://localhost:5000')
  
  socket.on('bed-updated', (bed) => {
    store.dispatch(bedUpdated(bed))
  })
  
  socket.on('blood-updated', (inventory) => {
    store.dispatch(inventoryUpdated(inventory))
  })
}

export const joinHospital = (hospitalId) => {
  if (socket) {
    socket.emit('join-hospital', hospitalId)
  }
}

export const getSocket = () => socket