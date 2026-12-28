
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import { useTheme } from '../context/ThemeContext'
import './Settings.css'

function Settings() {
  const { theme, setTheme } = useTheme()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await apiRequest('/users/me')
        setUser(data)
      } catch (err) {
        setError(err.message || 'Unable to load account information.')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
      </div>

      <section className="settings-section">
        <h2>Account Settings</h2>
        <p>Your registered account information.</p>

        {loading && <p>Loading account information...</p>}

        {error && (
          <p role="alert" style={{ color: '#ef4444' }}>
            {error}
          </p>
        )}

        {user && (
          <div className="settings-account-details">
            <div>
              <span>Username</span>
              <strong>{user.username}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>

            <div>
              <span>Account Status</span>
              <strong>{user.is_active ? 'Active' : 'Inactive'}</strong>
            </div>
          </div>
        )}
      </section>

      <section className="settings-section">
        <h2>Appearance</h2>
        <p>Choose the theme you want to use across FinTrack.</p>

        <div className="settings-theme-options">
          <button
            type="button"
            className={`settings-theme-button ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
          >
            <span>🌙</span>
            <span>Dark Theme</span>
            {theme === 'dark' && <span>✓</span>}
          </button>

          <button
            type="button"
            className={`settings-theme-button ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
          >
            <span>☀️</span>
            <span>Light Theme</span>
            {theme === 'light' && <span>✓</span>}
          </button>
        </div>

        <p className="settings-theme-status">
          Currently selected: {theme === 'dark' ? 'Dark' : 'Light'} Theme
        </p>
      </section>

      <section className="settings-section">
        <h2>Security</h2>
        <p>Manage your account security and password.</p>
      </section>
    </div>
  )
}

export default Settings
