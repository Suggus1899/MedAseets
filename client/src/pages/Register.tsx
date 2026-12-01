import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard, GoogleIcon } from '../components/AuthCard'

export default function Register() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3333'
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!firstName.trim() || !lastName.trim()) {
      setError('Ingresa tu nombre y tu apellido.')
      return
    }
    if (password.length < 8 || password.length > 32) {
      setError('La contraseña debe tener entre 8 y 32 caracteres.')
      return
    }
    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${apiUrl}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          email: email.trim(),
          password,
          passwordConfirmation,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const message =
          data?.errors?.[0]?.message || data?.message || 'No pudimos crear tu cuenta.'
        setError(message)
        setLoading(false)
        return
      }

      const session = data?.data ?? data
      if (!session?.token) {
        setError('Respuesta inesperada del servidor. Intenta de nuevo.')
        setLoading(false)
        return
      }

      localStorage.setItem('token', session.token)
      localStorage.setItem(
        'userName',
        session.user?.fullName || session.user?.username || `${firstName} ${lastName}`.trim()
      )
      navigate('/dashboard', { replace: true })
    } catch {
      setError('No se pudo conectar con el servidor. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Crea tu cuenta"
      subtitle="Empieza a ordenar tus ideas y a colaborar en tiempo real."
      nav={
        <nav className="sd-header-nav">
          <Link to="/login" className="sd-nav-cta">
            Iniciar sesión
          </Link>
          <Link to="/sobre-nosotros">Sobre nosotros</Link>
        </nav>
      }
    >
      <form className="sd-auth-form" onSubmit={handleSubmit}>
        {error && <div className="sd-auth-error">{error}</div>}

        <div className="sd-auth-row">
          <div className="sd-auth-field">
            <label htmlFor="register-first-name">Nombre</label>
            <input
              id="register-first-name"
              className="sd-auth-input"
              type="text"
              autoComplete="given-name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ana"
            />
          </div>
          <div className="sd-auth-field">
            <label htmlFor="register-last-name">Apellido</label>
            <input
              id="register-last-name"
              className="sd-auth-input"
              type="text"
              autoComplete="family-name"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="García"
            />
          </div>
        </div>

        <div className="sd-auth-field">
          <label htmlFor="register-username">Nombre de usuario</label>
          <input
            id="register-username"
            className="sd-auth-input"
            type="text"
            autoComplete="username"
            required
            minLength={3}
            maxLength={50}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ana_garcia"
          />
          <span className="sd-auth-help">Letras, números, punto y guión bajo.</span>
        </div>

        <div className="sd-auth-field">
          <label htmlFor="register-email">Correo electrónico</label>
          <input
            id="register-email"
            className="sd-auth-input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
        </div>

        <div className="sd-auth-field">
          <label htmlFor="register-password">Contraseña</label>
          <input
            id="register-password"
            className="sd-auth-input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
          />
        </div>

        <div className="sd-auth-field">
          <label htmlFor="register-password-confirmation">Confirmar contraseña</label>
          <input
            id="register-password-confirmation"
            className="sd-auth-input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            placeholder="Repite tu contraseña"
          />
        </div>

        <button type="submit" className="sd-auth-submit" disabled={loading}>
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>

      <div className="sd-auth-divider">o</div>

      <a href={`${apiUrl}/api/google/redirect`} className="sd-auth-google">
        <GoogleIcon />
        Registrarse con Google
      </a>

      <p className="sd-auth-alt">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </AuthCard>
  )
}
