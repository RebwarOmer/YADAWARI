import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import AuthCallback from './pages/AuthCallback'
import { useAuthStore } from './store/authStore'

export default function App() {
  const token = useAuthStore(s => s.token)
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    document.documentElement.style.backgroundColor = darkMode ? '#0a0a0a' : '#f5f5f5'
    document.body.style.backgroundColor = darkMode ? '#0a0a0a' : '#f5f5f5'
  }, [darkMode])

  return (
    <div style={{ minHeight: '100vh', backgroundColor: darkMode ? '#0a0a0a' : '#f5f5f5' }}>
      <Routes>
        <Route path="/login" element={!token ? <Login darkMode={darkMode} /> : <Navigate to="/" />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/" element={token
          ? <Home darkMode={darkMode} setDarkMode={setDarkMode} />
          : <Navigate to="/login" />}
        />
      </Routes>
    </div>
  )
}
