import { createRoot } from 'react-dom/client'
import init from './init.js'

init().then((app) => {
  createRoot(document.getElementById('root')).render(app)
})
