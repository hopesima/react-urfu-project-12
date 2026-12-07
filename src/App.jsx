import { Navigate, Route, Routes } from 'react-router'
import { useAuthToken } from './auth.js'
import Header from './Header.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SignupPage from './pages/SignupPage.jsx'

function ProtectedHome({ socket }) {
  const token = useAuthToken()

  return token ? <HomePage socket={socket} /> : <Navigate to="/login" replace />
}

function App({ socket }) {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProtectedHome socket={socket} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </>
  )
}

export default App
