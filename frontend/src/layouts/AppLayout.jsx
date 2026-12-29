
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Settings,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react'

import { useTheme } from '../context/ThemeContext'
import './AppLayout.css'

const navigation = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Transactions',
    path: '/transactions',
    icon: ArrowLeftRight,
  },
  {
    name: 'Analytics',
    path: '/analytics',
    icon: ChartNoAxesCombined,
  },
  {
    name: 'Budgets',
    path: '/budgets',
    icon: Wallet,
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]

function AppLayout() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">F</div>
          <span>FinTrack</span>
        </div>

        <div className="sidebar-section-label">
          MENU
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}

            <span>
              Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
            </span>
          </button>

          <button
            className="sidebar-link logout-button"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
