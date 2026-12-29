
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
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

const categoryColors = [
  '#9565f5',
  '#b17cf7',
  '#8055df',
  '#c18af5',
  '#6849cf',
  '#5795e8',
  '#43b89b',
  '#e5a44e',
]

const categoryIcons = {
  food: Utensils,
  'food & dining': Utensils,
  transport: Bus,
  travel: Bus,
  car: Car,
  property: CreditCard,
  rent: CreditCard,
  sports: Dumbbell,
  'sports & fitness': Dumbbell,
  shopping: ShoppingBag,
  animals: PawPrint,
  pets: PawPrint,
}

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

const getTransactionDate = (dateString) => {
  if (!dateString) return null

  const [year, month, day] = dateString.split('-').map(Number)

  if (!year || !month || !day) return null

  return new Date(year, month - 1, day)
}

const getCategoryIcon = (category) => {
  return categoryIcons[String(category || '').toLowerCase()] || ShoppingCart
}

const getDateLabel = (dateString) => {
  const date = getTransactionDate(dateString)

  if (!date) return 'Unknown date'

  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  const isSameDay = (first, second) =>
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()

  if (isSameDay(date, today)) return 'Today'
  if (isSameDay(date, yesterday)) return 'Yesterday'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

// ========================================
// ANALYTICS HELPER FUNCTIONS
// ========================================

const calculateTotal = (transactions) => {
  return transactions.reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0
  )
}

const calculateMonthlyTotals = (transactions, month, year) => {
  const monthlyTransactions = transactions.filter((transaction) => {
    const date = getTransactionDate(transaction.transaction_date)

    return (
      date &&
      date.getMonth() + 1 === month &&
      date.getFullYear() === year
    )
  })

  const income = calculateTotal(
    monthlyTransactions.filter(
      (transaction) => transaction.transaction_type === 'income'
    )
  )

  const expenses = calculateTotal(
    monthlyTransactions.filter(
      (transaction) => transaction.transaction_type === 'expense'
    )
  )

  return {
    monthlyTransactions,
    income,
    expenses,
    savings: income - expenses,
  }
}

const calculateCategoryTotals = (transactions) => {
  const categoryTotals = {}

  transactions
    .filter((transaction) => transaction.transaction_type === 'expense')
    .forEach((transaction) => {
      const name = String(transaction.category || 'Other').trim() || 'Other'
      const key = name.toLowerCase()

      if (!categoryTotals[key]) {
        categoryTotals[key] = {
          name,
          amount: 0,
        }
      }

      categoryTotals[key].amount += Number(transaction.amount || 0)
    })

  const categories = Object.values(categoryTotals)

  const total = calculateTotal(
    categories.map((category) => ({ amount: category.amount }))
  )

  return categories
    .map((category) => ({
      ...category,
      percentage:
        total > 0
          ? Math.round((category.amount / total) * 100)
          : 0,
      icon: getCategoryIcon(category.name),
    }))
    .sort((a, b) => b.amount - a.amount)
}

const calculateYearlyTotals = (transactions, year) => {
  const income = Array(12).fill(0)
  const expenses = Array(12).fill(0)

  transactions.forEach((transaction) => {
    const date = getTransactionDate(transaction.transaction_date)

    if (!date || date.getFullYear() !== year) return

    const monthIndex = date.getMonth()
    const amount = Number(transaction.amount || 0)

    if (transaction.transaction_type === 'income') {
      income[monthIndex] += amount
    } else if (transaction.transaction_type === 'expense') {
      expenses[monthIndex] += amount
    }
  })

  return { income, expenses }
}

const calculateWeeklyExpenses = (transactions, today) => {
  const weekStart = new Date(today)
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7))

  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 7)

  const weeklyExpenses = Array(7).fill(0)

  transactions
    .filter((transaction) => transaction.transaction_type === 'expense')
    .forEach((transaction) => {
      const date = getTransactionDate(transaction.transaction_date)

      if (date && date >= weekStart && date < weekEnd) {
        const weekday = (date.getDay() + 6) % 7
        weeklyExpenses[weekday] += Number(transaction.amount || 0)
      }
    })

  return weeklyExpenses
}

function Dashboard() {
  const { theme } = useTheme()

  const [profileOpen, setProfileOpen] = useState(false)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchTransactions = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await apiRequest('/transactions/')

        if (isMounted) {
          setTransactions(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load dashboard data.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchTransactions()

    return () => {
      isMounted = false
    }
  }, [])

  const isDark = theme === 'dark'
  const today = new Date()
  const currentMonth = today.getMonth() + 1
  const currentYear = today.getFullYear()

  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const textColor = isDark ? '#a1a8bd' : '#626a82'
  const gridColor = isDark ? '#292d45' : '#e8e9f2'

  const chartTooltip = {
    backgroundColor: isDark ? '#20243a' : '#ffffff',
    titleColor: isDark ? '#ffffff' : '#20243a',
    bodyColor: isDark ? '#d8d9e5' : '#626a82',
    borderColor: gridColor,
    borderWidth: 1,
    padding: 12,
    cornerRadius: 8,
  }

  // ========================================
  // DASHBOARD ANALYTICS
  // ========================================

  const dashboardData = useMemo(() => {
    const validTransactions = transactions.filter((transaction) =>
      getTransactionDate(transaction.transaction_date)
    )

    const incomeTransactions = validTransactions.filter(
      (transaction) => transaction.transaction_type === 'income'
    )

    const expenseTransactions = validTransactions.filter(
      (transaction) => transaction.transaction_type === 'expense'
    )

    // Total income and expenses across all transactions
    const totalIncome = calculateTotal(incomeTransactions)
    const totalExpenses = calculateTotal(expenseTransactions)

    // Current month calculations
    const monthlyData = calculateMonthlyTotals(
      validTransactions,
      currentMonth,
      currentYear
    )

    const monthlyIncome = monthlyData.income
    const monthlyExpenses = monthlyData.expenses
    const monthlySavings = monthlyData.savings

    // Category-wise monthly expense calculations
    const categoryData = calculateCategoryTotals(
      monthlyData.monthlyTransactions
    )

    const monthlyExpensePercentage =
      monthlyIncome > 0
        ? Math.min(Math.round((monthlyExpenses / monthlyIncome) * 100), 100)
        : 0

    // Current year income and expense calculations
    const yearlyData = calculateYearlyTotals(
      validTransactions,
      currentYear
    )

    const monthLabels = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ]

    // Current week expense calculations
    const weeklyExpenses = calculateWeeklyExpenses(
      validTransactions,
      today
    )

    // Latest four transactions
    const recentTransactions = [...validTransactions]
      .sort((a, b) => {
        const dateA = getTransactionDate(a.transaction_date)
        const dateB = getTransactionDate(b.transaction_date)

        return dateB - dateA || b.id - a.id
      })
      .slice(0, 4)
      .map((transaction) => ({
        ...transaction,
        icon: getCategoryIcon(transaction.category),
        date: getDateLabel(transaction.transaction_date),
        amount:
          transaction.transaction_type === 'income'
            ? `+ ${currency(transaction.amount)}`
            : `- ${currency(transaction.amount)}`,
      }))

    return {
      totalBalance: totalIncome - totalExpenses,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      monthlyExpensePercentage,
      categoryData,
      monthLabels,
      yearlyIncome: yearlyData.income,
      yearlyExpenses: yearlyData.expenses,
      weeklyExpenses,
      recentTransactions,
    }
  }, [transactions, currentMonth, currentYear])

  const summaryCards = [
    {
      title: 'Total Balance',
      amount: currency(dashboardData.totalBalance),
      detail: 'All transactions',
      icon: Wallet,
      color: 'balance',
    },
    {
      title: 'Income',
      amount: currency(dashboardData.monthlyIncome),
      detail: 'This month',
      icon: TrendingUp,
      color: 'income',
    },
    {
      title: 'Expenses',
      amount: currency(dashboardData.monthlyExpenses),
      detail: 'This month',
      icon: TrendingDown,
      color: 'expenses',
    },
    {
      title: 'Savings',
      amount: currency(dashboardData.monthlySavings),
      detail: 'This month',
      icon: PiggyBank,
      color: 'savings',
    },
  ]

  const expenseChartData = {
    labels: dashboardData.categoryData.map((category) => category.name),
    datasets: [
      {
        data: dashboardData.categoryData.map((category) => category.amount),
        backgroundColor: dashboardData.categoryData.map(
          (_, index) => categoryColors[index % categoryColors.length]
        ),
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
    labels: dashboardData.monthLabels,
    datasets: [
      {
        label: 'Expenses',
        data: dashboardData.yearlyExpenses,
        borderColor: '#b05be9',
        backgroundColor: 'rgba(176, 91, 233, 0.22)',
        fill: true,
        tension: 0.42,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
      {
        label: 'Income',
        data: dashboardData.yearlyIncome,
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
        ticks: {
          color: textColor,
          font: { size: 10 },
          callback: (value) => `₹${Number(value).toLocaleString('en-IN')}`,
        },
        border: { display: false },
      },
    },
  }

  const statisticsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Expenses',
        data: dashboardData.weeklyExpenses,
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
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: {
          color: textColor,
          font: { size: 10 },
          callback: (value) => `₹${Number(value).toLocaleString('en-IN')}`,
        },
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

      {error && (
        <div className="dashboard-error" role="alert">
          Unable to load dashboard data: {error}
        </div>
      )}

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
              <h2>{loading ? '...' : card.amount}</h2>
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
            {dashboardData.categoryData.length > 0 ? (
              <Doughnut
                data={expenseChartData}
                options={expenseChartOptions}
              />
            ) : (
              <div className="chart-empty-state">
                No expenses this month
              </div>
            )}

            <div className="all-expenses-center">
              <strong>
                {dashboardData.monthlyExpensePercentage}%
              </strong>
              <span>Spent</span>
            </div>
          </div>

          <div className="expense-legend">
            {dashboardData.categoryData.slice(0, 4).map((category, index) => (
              <div className="expense-legend-item" key={category.name}>
                <span className="legend-name">
                  <span
                    className="legend-dot"
                    style={{
                      backgroundColor:
                        categoryColors[index % categoryColors.length],
                    }}
                  />
                  {category.name}
                </span>
                <strong>{category.percentage}%</strong>
              </div>
            ))}

            {!loading && dashboardData.categoryData.length === 0 && (
              <p>No category data available.</p>
            )}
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
            {dashboardData.categoryData.map((category, index) => {
              const CategoryIcon = category.icon

              const data = {
                datasets: [
                  {
                    data: [
                      category.percentage,
                      100 - category.percentage,
                    ],
                    backgroundColor: [
                      categoryColors[index % categoryColors.length],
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
                  <strong>{currency(category.amount)}</strong>
                </div>
              )
            })}

            {!loading && dashboardData.categoryData.length === 0 && (
              <p>No spending categories available this month.</p>
            )}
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
            {dashboardData.weeklyExpenses.some((amount) => amount > 0) ? (
              <Bar data={statisticsData} options={statisticsOptions} />
            ) : (
              <div className="chart-empty-state">
                No expenses recorded this week
              </div>
            )}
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
            {dashboardData.recentTransactions.map((transaction) => {
              const Icon = transaction.icon

              return (
                <div
                  className="transaction-item"
                  key={transaction.id}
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
                    className={`transaction-amount ${transaction.transaction_type}`}
                  >
                    {transaction.amount}
                  </strong>
                </div>
              )
            })}

            {!loading && dashboardData.recentTransactions.length === 0 && (
              <p>No transactions available yet.</p>
            )}

            {loading && <p>Loading transactions...</p>}
          </div>
        </article>
      </section>
    </div>
  )
}

export default Dashboard
