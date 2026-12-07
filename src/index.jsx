import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import '@mantine/core/styles.css'
import init from './init.jsx'

const socket = io()

init(socket).then((app) => {
  createRoot(document.getElementById('root')).render(app)
})
