import { StrictMode } from 'react'
import { MantineProvider } from '@mantine/core'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'

export default async function init(socket) {
  return (
    <StrictMode>
      <MantineProvider>
        <BrowserRouter>
          <App socket={socket} />
        </BrowserRouter>
      </MantineProvider>
    </StrictMode>
  )
}
