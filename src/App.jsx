import { Navigate, Route, Routes } from 'react-router'
import { useAuthToken } from './auth.js'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function ProtectedHome({ socket }) {
  const token = useAuthToken()

  return token ? <HomePage socket={socket} /> : <Navigate to="/login" replace />
}

function App({ socket }) {
  return (
    <Routes>
      <Route path="/" element={<ProtectedHome socket={socket} />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}

export default App
