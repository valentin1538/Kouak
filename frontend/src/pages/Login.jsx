import { useState } from 'react'
import { api, setAuthToken } from '../api'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useFormValidation } from '../hooks/useFormValidation'
import { loginSchema } from '../utils/validation'

export default function Login() {
  const [apiError, setApiError] = useState('')
  const navigate = useNavigate()
  const { setUser } = useAuth()
  
  const { values, errors, isValid, handleChange } = useFormValidation(
    { email: '', password: '' },
    loginSchema
  )

  async function onSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    
    setApiError('')
    try {
      const { data } = await api.post('/auth/login', values)
      setAuthToken(data.token)
      setUser(data.user)
      navigate('/chat')
    } catch (e) {
      setApiError('Identifiants invalides')
    }
  }

  return (
    <div className="neon-card">
      <h1 className="brand">KOUAK</h1>
      <h2 className="subtitle">Connexion</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <div>
          <input 
            className="neon-input" 
            placeholder="Email" 
            value={values.email} 
            onChange={handleChange('email')} 
          />
          {errors.email && <p className="error" style={{ marginTop: 4, fontSize: 12 }}>{errors.email}</p>}
        </div>
        
        <div>
          <input 
            className="neon-input" 
            placeholder="Mot de passe" 
            type="password" 
            value={values.password} 
            onChange={handleChange('password')} 
          />
          {errors.password && <p className="error" style={{ marginTop: 4, fontSize: 12 }}>{errors.password}</p>}
        </div>
        
        <button 
          type="submit" 
          className="neon-button" 
          disabled={!isValid}
          style={{ opacity: isValid ? 1 : 0.6 }}
        >
          Se connecter
        </button>
      </form>
      {apiError && <p className="error" style={{ marginTop: 8 }}>{apiError}</p>}
      <p style={{ marginTop: 12 }}>Pas de compte ? <Link to="/register" className="link">Inscription</Link></p>
    </div>
  )
}



