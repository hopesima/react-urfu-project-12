import { StrictMode } from 'react'
import App from './App.jsx'

export default async function init(socket) {
  return (
    <StrictMode>
      <App socket={socket} />
    </StrictMode>
  )
}
