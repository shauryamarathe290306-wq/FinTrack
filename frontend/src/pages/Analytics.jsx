
import { useEffect, useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
} from 'lucide-react'
import { apiRequest } from '../services/api'
import { useTheme } from '../context/ThemeContext'
import './Analytics.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
)

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const categoryColors = [
  '#9875f5',
  '#6e8cf5',
  '#d17af0',
  '#42c9a0',
  '#f2a65a',
  '#5795e8',
  '#e17b91',
  '#8d9aab',
]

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

const getWeekStart = (date) => {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  return start
}

function Analytics() {
  const [period, setPeriod] = useState('Yearly')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { theme } = useTheme()
  const isDark = theme === 'dark'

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
          setError(err.message || 'Unable to load analytics data.')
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

  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYear = today.getFullYear()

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

  const filteredData = useMemo(() => {
    const validTransactions = transactions.filter((transaction) =>
      getTransactionDate(transaction.transaction_date)
    )

    const weekStart = getWeekStart(today)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 7)

    const selectedTransactions = validTransactions.filter((transaction) => {
      const date = getTransactionDate(transaction.transaction_date)

      if (period === 'Weekly') {
        return date >= weekStart && date < weekEnd
      }

      if (period === 'Monthly') {
        return (
          date.getMonth() === currentMonth &&
          date.getFullYear() === currentYear
        )
      }

      return date.getFullYear() === currentYear
    })

    const incomeTransactions = selectedTransactions.filter(
      (transaction) => transaction.transaction_type === 'income'
    )

    const expenseTransactions = selectedTransactions.filter(
      (transaction) => transaction.transaction_type === 'expense'
    )

    const totalIncome = incomeTransactions.reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

    const totalExpenses = expenseTransactions.reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

    const netSavings = totalIncome - totalExpenses

    const savingsRate =
      totalIncome > 0
        ? (netSavings / totalIncome) * 100
        : 0

    const categoryTotals = {}

    expenseTransactions.forEach((transaction) => {
      const name =
        String(transaction.category || 'Other').trim() || 'Other'

      const key = name.toLowerCase()

      if (!categoryTotals[key]) {
        categoryTotals[key] = {
          name,
          amount: 0,
        }
      }

      categoryTotals[key].amount += Number(transaction.amount || 0)
    })

    const categoryEntries = Object.values(categoryTotals)
      .sort((a, b) => b.amount - a.amount)

    const categoryData = {
      labels: categoryEntries.map((category) => category.name),
      datasets: [
        {
          data: categoryEntries.map((category) => category.amount),
          backgroundColor: categoryEntries.map(
            (_, index) => categoryColors[index % categoryColors.length]
          ),
          borderWidth: 0,
          hoverOffset: 7,
        },
      ],
    }

    let lineLabels = []
    let incomeData = []
    let expenseData = []

    if (period === 'Yearly') {
      lineLabels = months
      incomeData = Array(12).fill(0)
      expenseData = Array(12).fill(0)

      selectedTransactions.forEach((transaction) => {
        const date = getTransactionDate(transaction.transaction_date)
        const index = date.getMonth()
        const amount = Number(transaction.amount || 0)

        if (transaction.transaction_type === 'income') {
          incomeData[index] += amount
        } else if (transaction.transaction_type === 'expense') {
          expenseData[index] += amount
        }
      })
    } else if (period === 'Monthly') {
      const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
      ).getDate()

      lineLabels = Array.from(
        { length: daysInMonth },
        (_, index) => String(index + 1)
      )

      incomeData = Array(daysInMonth).fill(0)
      expenseData = Array(daysInMonth).fill(0)

      selectedTransactions.forEach((transaction) => {
        const date = getTransactionDate(transaction.transaction_date)
        const index = date.getDate() - 1
        const amount = Number(transaction.amount || 0)

        if (transaction.transaction_type === 'income') {
          incomeData[index] += amount
        } else if (transaction.transaction_type === 'expense') {
          expenseData[index] += amount
        }
      })
    } else {
      lineLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      incomeData = Array(7).fill(0)
      expenseData = Array(7).fill(0)

      selectedTransactions.forEach((transaction) => {
        const date = getTransactionDate(transaction.transaction_date)
        const index = (date.getDay() + 6) % 7
        const amount = Number(transaction.amount || 0)

        if (transaction.transaction_type === 'income') {
          incomeData[index] += amount
        } else if (transaction.transaction_type === 'expense') {
          expenseData[index] += amount
        }
      })
    }

    const weeklyExpenses = Array(7).fill(0)

    validTransactions
      .filter((transaction) => transaction.transaction_type === 'expense')
      .forEach((transaction) => {
        const date = getTransactionDate(transaction.transaction_date)

        if (date >= weekStart && date < weekEnd) {
          const index = (date.getDay() + 6) % 7
          weeklyExpenses[index] += Number(transaction.amount || 0)
        }
      })

    return {
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate,
      categoryData,
      lineLabels,
      incomeData,
      expenseData,
      weeklyExpenses,
      hasCategories: categoryEntries.length > 0,
    }
  }, [transactions, period, currentMonth, currentYear])

  const summaryCards = [
    {
      title: 'Total Income',
      amount: currency(filteredData.totalIncome),
      icon: Wallet,
      color: 'purple',
      detail: 'Financial inflow',
    },
    {
      title: 'Total Expenses',
      amount: currency(filteredData.totalExpenses),
      icon: TrendingDown,
      color: 'red',
      detail: 'Recorded spending',
    },
    {
      title: 'Net Savings',
      amount: currency(filteredData.netSavings),
      icon: PiggyBank,
      color: 'green',
      detail: 'Income minus expenses',
    },
    {
      title: 'Savings Rate',
      amount: `${filteredData.savingsRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'blue',
      detail: 'Of total income',
    },
  ]

  const lineData = {
    labels: filteredData.lineLabels,
    datasets: [
      {
        label: 'Income',
        data: filteredData.incomeData,
        borderColor: '#9875f5',
        backgroundColor: 'rgba(152,117,245,0.12)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Expenses',
        data: filteredData.expenseData,
        borderColor: '#d17af0',
        backgroundColor: 'rgba(209,122,240,0.08)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          color: textColor,
        },
      },
      tooltip: chartTooltip,
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: {
          color: textColor,
          callback: (value) =>
            `₹${Number(value).toLocaleString('en-IN')}`,
        },
        border: { display: false },
      },
    },
  }

  const barData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Expenses',
        data: filteredData.weeklyExpenses,
        backgroundColor: '#9169ef',
        borderRadius: 7,
        barThickness: 18,
      },
    ],
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: textColor,
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: chartTooltip,
    },
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <span className="page-eyebrow">FINANCIAL INSIGHTS</span>
          <h1>Analytics</h1>
          <p>Understand your financial habits and spending patterns.</p>
        </div>

        <select value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option>Weekly</option>
          <option>Monthly</option>
          <option>Yearly</option>
        </select>
      </div>

      {error && (
        <div className="analytics-error" role="alert">
          Unable to load analytics data: {error}
        </div>
      )}

      <div className="analytics-summary">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div className="analytics-summary-card" key={card.title}>
              <div className={`analytics-summary-icon ${card.color}`}>
                <Icon size={21} />
              </div>
              <span>{card.title}</span>
              <h2>{loading ? '...' : card.amount}</h2>
              <small>{card.detail}</small>
            </div>
          )
        })}
      </div>

      <div className="analytics-grid">
        <section className="analytics-card analytics-wide">
          <div className="analytics-card-heading">
            <div>
              <h2>Income vs Expenses</h2>
              <p>{period} financial comparison</p>
            </div>
            <span>{period}</span>
          </div>

          <div className="analytics-line-chart">
            <Line data={lineData} options={chartOptions} />
          </div>
        </section>

        <section className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Expense Breakdown</h2>
              <p>Spending by category</p>
            </div>
          </div>

          <div className="analytics-doughnut-chart">
            {filteredData.hasCategories ? (
              <Doughnut
                data={filteredData.categoryData}
                options={doughnutOptions}
              />
            ) : (
              <div className="chart-empty-state">
                No expense categories available.
              </div>
            )}
          </div>
        </section>

        <section className="analytics-card">
          <div className="analytics-card-heading">
            <div>
              <h2>Weekly Activity</h2>
              <p>Daily expense overview</p>
            </div>
          </div>

          <div className="analytics-bar-chart">
            {filteredData.weeklyExpenses.some((amount) => amount > 0) ? (
              <Bar data={barData} options={chartOptions} />
            ) : (
              <div className="chart-empty-state">
                No expenses recorded this week.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Analytics
