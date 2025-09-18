import { useState } from 'react'
import { api, setAuthToken } from '../api'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useFormValidation } from '../hooks/useFormValidation'
import { registerSchema } from '../utils/validation'

export default function Register() {
  const [apiError, setApiError] = useState('')
  const navigate = useNavigate()
  const { setUser } = useAuth()
  
  const { values, errors, isValid, handleChange } = useFormValidation(
    { username: '', email: '', password: '', confirmPassword: '' },
    registerSchema
  )

  async function onSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    
    setApiError('')
    try {
      const { data } = await api.post('/auth/register', { 
        username: values.username, 
        email: values.email, 
        password: values.password 
      })
      setAuthToken(data.token)
      setUser(data.user)
      navigate('/chat')
    } catch (e) {
      setApiError("Impossible de s'inscrire")
    }
  }

  return (
    <div className="neon-card">
      <h1 className="brand">KOUAK</h1>
      <h2 className="subtitle">Inscription</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <div>
          <input 
            className="neon-input" 
            placeholder="Nom d'utilisateur" 
            value={values.username} 
            onChange={handleChange('username')} 
          />
          {errors.username && <p className="error" style={{ marginTop: 4, fontSize: 12 }}>{errors.username}</p>}
        </div>
        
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
        
        <div>
          <input 
            className="neon-input" 
            placeholder="Confirmer le mot de passe" 
            type="password" 
            value={values.confirmPassword} 
            onChange={handleChange('confirmPassword')} 
          />
          {errors.confirmPassword && <p className="error" style={{ marginTop: 4, fontSize: 12 }}>{errors.confirmPassword}</p>}
        </div>
        
        <button 
          type="submit" 
          className="neon-button" 
          disabled={!isValid}
          style={{ opacity: isValid ? 1 : 0.6 }}
        >
          Créer un compte
        </button>
      </form>
      {apiError && <p className="error" style={{ marginTop: 8 }}>{apiError}</p>}
      <p style={{ marginTop: 12 }}>Déjà un compte ? <Link to="/login" className="link">Connexion</Link></p>
    </div>
  )
}



