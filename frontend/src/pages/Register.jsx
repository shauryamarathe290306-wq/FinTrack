
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Wallet } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import './Auth.css'

function Register() {
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    username: '',
    email: '',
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
    console.log('Registration form submitted:', formData)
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
          <h1>Create Account</h1>
          <p>Start managing your finances with FinTrack.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>

            <input
              id="username"
              name="username"
              type="text"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              minLength={3}
              maxLength={50}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <div className="password-input-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                maxLength={128}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-button">
            Create Account
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign In</Link>
        </p>
      </div>

      <p className="auth-copyright">
        Copyright 2026 FinTrack. Take control of your finances.
      </p>
    </div>
  )
}

export default Register
