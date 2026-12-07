import { useEffect } from 'react'
import App from './App.jsx'

function ManagedApp({ socket, owned }) {
  useEffect(() => {
    if (!owned) return undefined
    socket.connect()
    return () => socket.disconnect()
  }, [socket, owned])

  return <App socket={socket} />
}

export default ManagedApp
