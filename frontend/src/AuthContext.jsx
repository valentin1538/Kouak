import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, setAuthToken } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      setAuthToken(token)
      api.get('/me')
        .then(({ data }) => setUser(data))
        .catch(() => setAuthToken(null))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const logout = () => {
    setAuthToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({ user, setUser, loading, setAuthToken, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}


