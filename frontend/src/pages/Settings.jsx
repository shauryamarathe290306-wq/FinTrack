
import './Settings.css'
import { useTheme } from '../context/ThemeContext'

function Settings() {
  const { theme, setTheme } = useTheme()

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
        <p>Manage your personal account information.</p>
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
