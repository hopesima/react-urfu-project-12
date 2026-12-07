import { createRoot } from 'react-dom/client'
import '@mantine/core/styles.css'
import init from './init.js'

init().then((app) => {
  createRoot(document.getElementById('root')).render(app)
})
