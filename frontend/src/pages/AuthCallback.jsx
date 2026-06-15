import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../api/client'

export default function AuthCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { setToken, setUser } = useAuthStore()

  useEffect(() => {
    const token = params.get('token')
    if (!token) return navigate('/login')
    setToken(token)
    api.get('/user').then(res => {
      setUser(res.data)
      navigate('/')
    })
  }, [])

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
      <p className="text-neutral-500 text-sm">Signing you in...</p>
    </div>
  )
}
