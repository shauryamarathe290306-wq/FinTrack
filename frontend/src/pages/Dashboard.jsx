
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ShoppingCart,
  Bus,
  CreditCard,
  Bell,
  UserRound,
} from 'lucide-react'

import './Dashboard.css'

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

const expenseCategories = [
  { name: 'Food', percentage: 35, color: '#8b5cf6' },
  { name: 'Travel', percentage: 25, color: '#a78bfa' },
  { name: 'Shopping', percentage: 20, color: '#c084fc' },
  { name: 'Others', percentage: 20, color: '#6366f1' },
]

const recentTransactions = [
  {
    title: 'Groceries',
    category: 'Food',
    amount: '- ₹1,500',
    type: 'expense',
    icon: ShoppingCart,
  },
  {
    title: 'College Travel',
    category: 'Transport',
    amount: '- ₹450',
    type: 'expense',
    icon: Bus,
  },
  {
    title: 'Monthly Allowance',
    category: 'Income',
    amount: '+ ₹5,000',
    type: 'income',
    icon: CreditCard,
  },
]

function Dashboard() {
  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-date">MONDAY, 21 DECEMBER</p>
          <h1>Welcome back!</h1>
          <p className="dashboard-subtitle">
            Here's your financial overview.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <button type="button" aria-label="Notifications">
            <Bell size={20} />
          </button>
          <div className="dashboard-avatar">
            <UserRound size={20} />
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

      <section className="dashboard-content-grid">
        <article className="dashboard-card expense-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Expense Breakdown</h2>
              <p>Your spending by category</p>
            </div>
            <span className="card-period">This month</span>
          </div>

          <div className="expense-breakdown">
            <div className="expense-donut">
              <div className="expense-donut-center">
                <strong>₹14.7k</strong>
                <span>Spent</span>
              </div>
            </div>

            <div className="expense-legend">
              {expenseCategories.map((category) => (
                <div
                  className="expense-legend-item"
                  key={category.name}
                >
                  <span className="legend-name">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </span>

                  <strong>{category.percentage}%</strong>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="dashboard-card transactions-card">
          <div className="dashboard-card-heading">
            <div>
              <h2>Recent Transactions</h2>
              <p>Your latest transactions</p>
            </div>

            <button type="button" className="view-all-button">
              View all
            </button>
          </div>

          <div className="transaction-list">
            {recentTransactions.map((transaction) => {
              const Icon = transaction.icon

              return (
                <div
                  className="transaction-item"
                  key={transaction.title}
                >
                  <div className="transaction-icon">
                    <Icon size={19} />
                  </div>

                  <div className="transaction-details">
                    <strong>{transaction.title}</strong>
                    <span>{transaction.category}</span>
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
