
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import { useTheme } from '../context/ThemeContext'
import './Settings.css'

function Settings() {
  const { theme, setTheme } = useTheme()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordMessageType, setPasswordMessageType] = useState('')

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

  const handlePasswordChange = async (event) => {
    event.preventDefault()

    setPasswordMessage('')
    setPasswordMessageType('')

    if (newPassword !== confirmPassword) {
      setPasswordMessage('New password and confirmation do not match.')
      setPasswordMessageType('error')
      return
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      setPasswordMessage('New password must be between 8 and 128 characters.')
      setPasswordMessageType('error')
      return
    }

    if (currentPassword === newPassword) {
      setPasswordMessage('New password must be different from your current password.')
      setPasswordMessageType('error')
      return
    }

    try {
      setPasswordLoading(true)

      const response = await apiRequest('/users/me/password', {
        method: 'PUT',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      })

      setPasswordMessage(
        response.message || 'Password changed successfully.'
      )
      setPasswordMessageType('success')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordMessage(
        err.message || 'Unable to change password. Please try again.'
      )
      setPasswordMessageType('error')
    } finally {
      setPasswordLoading(false)
    }
  }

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
        <p>Change your password to keep your account secure.</p>

        <form
          className="settings-password-form"
          onSubmit={handlePasswordChange}
        >
          <div className="settings-form-group">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              className="settings-password-input"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <div className="settings-form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              className="settings-password-input"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <div className="settings-form-group">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              className="settings-password-input"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          {passwordMessage && (
            <p
              className={`settings-password-message ${passwordMessageType}`}
              role="status"
            >
              {passwordMessage}
            </p>
          )}

          <button
            type="submit"
            className="settings-password-submit"
            disabled={passwordLoading}
          >
            {passwordLoading ? 'Changing Password...' : 'Change Password'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default Settings
