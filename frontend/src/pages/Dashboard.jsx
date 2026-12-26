

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Line, Bar } from 'react-chartjs-2'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Bell,
  UserRound,
  Search,
  ChevronDown,
  ShoppingCart,
  Bus,
  CreditCard,
  CalendarDays,
  Utensils,
  Car,
  Dumbbell,
  ShoppingBag,
  PawPrint,
} from 'lucide-react'

import { useTheme } from '../context/ThemeContext'
import './Dashboard.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
)

const summaryCards = [
  {
    title: 'Total Balance',
    amount: '₹45,250',
    detail: '+12.5% this month',
    icon: Wallet,
    color: 'balance',
  },
  {
    title: 'Income',
    amount: '₹60,000',
    detail: 'This month',
    icon: TrendingUp,
    color: 'income',
  },
  {
    title: 'Expenses',
    amount: '₹14,750',
    detail: 'This month',
    icon: TrendingDown,
    color: 'expenses',
  },
  {
    title: 'Savings',
    amount: '₹45,250',
    detail: 'This month',
    icon: PiggyBank,
    color: 'savings',
  },
]

const categoryData = [
  { name: 'Food', amount: '₹423', percentage: 75, icon: Utensils },
  { name: 'Car', amount: '₹187', percentage: 48, icon: Car },
  { name: 'Sports', amount: '₹125', percentage: 62, icon: Dumbbell },
  { name: 'Shopping', amount: '₹57', percentage: 35, icon: ShoppingBag },
  { name: 'Animals', amount: '₹32', percentage: 25, icon: PawPrint },
]

const transactions = [
  {
    title: 'Groceries',
    category: 'Food',
    amount: '- ₹1,500',
    date: 'Today',
    type: 'expense',
    icon: ShoppingCart,
  },
  {
    title: 'College Travel',
    category: 'Transport',
    amount: '- ₹450',
    date: 'Yesterday',
    type: 'expense',
    icon: Bus,
  },
  {
    title: 'Monthly Allowance',
    category: 'Income',
    amount: '+ ₹5,000',
    date: '3 days ago',
    type: 'income',
    icon: CreditCard,
  },
  {
    title: 'Shopping',
    category: 'Shopping',
    amount: '- ₹850',
    date: '4 days ago',
    type: 'expense',
    icon: ShoppingBag,
  },
]

const categoryColors = [
  '#9565f5',
  '#b17cf7',
  '#8055df',
  '#c18af5',
  '#6849cf',
]

function Dashboard() {
  const { theme } = useTheme()
  const [profileOpen, setProfileOpen] = useState(false)

  const isDark = theme === 'dark'
  const today = new Date()

  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const textColor = isDark ? '#a1a8bd' : '#626a82'
  const gridColor = isDark ? '#292d45' : '#e8e9f2'

  const chartFont = {
    color: textColor,
    family: 'Inter, sans-serif',
  }

  const chartTooltip = {
    backgroundColor: isDark ? '#20243a' : '#ffffff',
    titleColor: isDark ? '#ffffff' : '#20243a',
    bodyColor: isDark ? '#d8d9e5' : '#626a82',
    borderColor: gridColor,
    borderWidth: 1,
    padding: 12,
    cornerRadius: 8,
  }

  const expenseChartData = {
    labels: ['Food', 'Car', 'Sports', 'Other'],
    datasets: [
      {
        data: [25, 17, 19, 23],
        backgroundColor: ['#9565f5', '#b17cf7', '#8055df', '#c18af5'],
        borderWidth: 0,
        hoverOffset: 7,
      },
    ],
  }

  const expenseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '76%',
    plugins: {
      legend: { display: false },
      tooltip: chartTooltip,
    },
  }

  const analyticsData = {
    labels: [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ],
    datasets: [
      {
        label: 'Expenses',
        data: [25, 42, 32, 49, 45, 27, 38, 22, 35, 65, 30, 48],
        borderColor: '#b05be9',
        backgroundColor: 'rgba(176, 91, 233, 0.22)',
        fill: true,
        tension: 0.42,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
      {
        label: 'Income',
        data: [35, 22, 40, 30, 55, 35, 25, 43, 28, 50, 35, 58],
        borderColor: '#8b63f6',
        backgroundColor: 'rgba(139, 99, 246, 0.16)',
        fill: true,
        tension: 0.42,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  }

  const analyticsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: textColor,
          usePointStyle: true,
          boxWidth: 7,
          boxHeight: 7,
          padding: 14,
          font: { size: 10 },
        },
      },
      tooltip: chartTooltip,
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { size: 10 } },
        border: { display: false },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { size: 10 } },
        border: { display: false },
      },
    },
  }

  const statisticsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Expenses',
        data: [180, 90, 280, 420, 170, 310, 220],
        backgroundColor: '#9565f5',
        borderRadius: 5,
        barThickness: 10,
      },
    ],
  }

  const statisticsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: chartTooltip,
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { size: 10 } },
        border: { display: false },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { size: 10 } },
        border: { display: false },
      },
    },
  }

  const firstDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    1,
  ).getDay()

  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate()

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-date">{formattedDate}</p>
          <h1>Welcome back!</h1>
          <p className="dashboard-subtitle">
            Here's your financial overview.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <label className="dashboard-search">
            <Search size={17} />
            <input type="search" placeholder="Search..." />
          </label>

          <button type="button" aria-label="Notifications">
            <Bell size={19} />
          </button>

          <div className="profile-menu-wrapper">
            <button
              type="button"
              className="dashboard-avatar"
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <UserRound size={20} />
              <ChevronDown size={13} />
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <strong>My Account</strong>
                <Link to="/settings">Settings</Link>
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                >
                  Close menu
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="summary-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <article
              className={`summary-card ${card.color}`}
              key={card.title}
            >
              <div className="summary-card-top">
                <span>{card.title}</span>
                <Icon size={21} />
              </div>
              <h2>{card.amount}</h2>
              <p>{card.detail}</p>
            </article>
          )
        })}
      </section>

      <section className="dashboard-analytics-grid">
        <article className="dashboard-card all-expenses-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>All Expenses</h2>
              <p>Your spending categories</p>
            </div>
            <span className="card-period">This month</span>
          </div>

          <div className="all-expenses-chart">
            <Doughnut
              data={expenseChartData}
              options={expenseChartOptions}
            />
            <div className="all-expenses-center">
              <strong>84%</strong>
              <span>Spent</span>
            </div>
          </div>

          <div className="expense-legend">
            {expenseChartData.labels.map((label, index) => (
              <div className="expense-legend-item" key={label}>
                <span className="legend-name">
                  <span
                    className="legend-dot"
                    style={{
                      backgroundColor:
                        expenseChartData.datasets[0].backgroundColor[index],
                    }}
                  />
                  {label}
                </span>
                <strong>
                  {[25, 17, 19, 23][index]}%
                </strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-card analytics-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Analytics</h2>
              <p>Income and expenses overview</p>
            </div>
            <span className="card-period">This year</span>
          </div>

          <div className="analytics-chart">
            <Line data={analyticsData} options={analyticsOptions} />
          </div>
        </article>

        <article className="dashboard-card calendar-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Today</h2>
              <p>
                {today.toLocaleDateString('en-IN', {
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
            <CalendarDays size={19} />
          </div>

          <div className="calendar-grid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <span className="calendar-weekday" key={day}>
                {day}
              </span>
            ))}

            {calendarCells.map((day, index) => (
              <span
                className={`calendar-day ${
                  day === today.getDate() ? 'today' : ''
                }`}
                key={`${day}-${index}`}
              >
                {day || ''}
              </span>
            ))}
          </div>
        </article>

        <article className="dashboard-card categories-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Categories</h2>
              <p>Spending by category</p>
            </div>
            <span className="card-period">This month</span>
          </div>

          <div className="category-chart-list">
            {categoryData.map((category, index) => {
              const CategoryIcon = category.icon

              const data = {
                datasets: [
                  {
                    data: [category.percentage, 100 - category.percentage],
                    backgroundColor: [
                      categoryColors[index],
                      isDark ? '#292d45' : '#ececf4',
                    ],
                    borderWidth: 0,
                  },
                ],
              }

              const options = {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '76%',
                plugins: {
                  legend: { display: false },
                  tooltip: { enabled: false },
                },
              }

              return (
                <div className="category-chart-item" key={category.name}>
                  <div className="category-donut">
                    <Doughnut data={data} options={options} />
                    <span>{category.percentage}%</span>
                  </div>

                  <CategoryIcon size={15} />
                  <span className="category-chart-name">
                    {category.name}
                  </span>
                  <strong>{category.amount}</strong>
                </div>
              )
            })}
          </div>
        </article>

        <article className="dashboard-card statistics-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Statistics</h2>
              <p>Weekly expense activity</p>
            </div>
            <span className="card-period">This week</span>
          </div>

          <div className="statistics-chart">
            <Bar data={statisticsData} options={statisticsOptions} />
          </div>
        </article>

        <article className="dashboard-card transactions-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Transactions</h2>
              <p>Your latest activity</p>
            </div>
            <Link to="/transactions" className="view-all-button">
              View all
            </Link>
          </div>

          <div className="transaction-list">
            {transactions.map((transaction) => {
              const Icon = transaction.icon

              return (
                <div
                  className="transaction-item"
                  key={transaction.title}
                >
                  <div className="transaction-icon">
                    <Icon size={18} />
                  </div>

                  <div className="transaction-details">
                    <strong>{transaction.title}</strong>
                    <span>
                      {transaction.category} · {transaction.date}
                    </span>
                  </div>

                  <strong
                    className={`transaction-amount ${transaction.type}`}
                  >
                    {transaction.amount}
                  </strong>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </div>
  )
}

export default Dashboard
