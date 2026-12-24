import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Wallet } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import './Auth.css'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username_or_email: '',
    password: '',
  })

  const { theme, toggleTheme } = useTheme()

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    console.log('Login form submitted:', formData)
  }

  return (
    <div className="auth-page">
      <button
        className="auth-theme-toggle"
        type="button"
        onClick={toggleTheme}
      >
        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </button>

      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Wallet size={25} />
          </div>

          <span>FinTrack</span>
        </div>

        <div className="auth-heading">
          <h1>Welcome Back!</h1>
          <p>Sign in to continue managing your finances.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username_or_email">
              Username or Email
            </label>

            <input
              id="username_or_email"
              name="username_or_email"
              type="text"
              placeholder="Enter your username or email"
              value={formData.username_or_email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-button">
            Sign In
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Create Account</Link>
        </p>
      </div>

      <p className="auth-copyright">
        Copyright 2026 FinTrack. Take control of your finances.
      </p>
    </div>
  )
}

export default Login