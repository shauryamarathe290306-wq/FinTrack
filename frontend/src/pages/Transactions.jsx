
import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  Car,
  Utensils,
  Wallet,
  Dumbbell,
  MoreHorizontal,
} from 'lucide-react'
import './Transactions.css'

const demoTransactions = [
  { id: 1, title: 'Groceries', category: 'Food', date: 'Today', amount: 1500, type: 'expense', icon: ShoppingBag },
  { id: 2, title: 'College Travel', category: 'Transport', date: 'Yesterday', amount: 450, type: 'expense', icon: Car },
  { id: 3, title: 'Monthly Allowance', category: 'Income', date: '3 days ago', amount: 5000, type: 'income', icon: Wallet },
  { id: 4, title: 'Shopping', category: 'Shopping', date: '4 days ago', amount: 850, type: 'expense', icon: ShoppingBag },
  { id: 5, title: 'Restaurant', category: 'Food', date: '5 days ago', amount: 650, type: 'expense', icon: Utensils },
  { id: 6, title: 'Gym Membership', category: 'Sports', date: '6 days ago', amount: 1200, type: 'expense', icon: Dumbbell },
]

function Transactions() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredTransactions = useMemo(() => {
    return demoTransactions.filter((transaction) => {
      const matchesSearch =
        transaction.title.toLowerCase().includes(search.toLowerCase()) ||
        transaction.category.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' || transaction.type === filter

      return matchesSearch && matchesFilter
    })
  }, [search, filter])

  const totalIncome = demoTransactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalExpenses = demoTransactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <span className="page-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Transactions</h1>
          <p>Manage and track all your income and expenses.</p>
        </div>

        <button className="add-transaction-btn" type="button" disabled>
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      <div className="transaction-summary">
        <div className="transaction-summary-card">
          <div className="summary-icon income-icon">
            <ArrowDownLeft size={21} />
          </div>
          <span>Total Income</span>
          <h2>₹{totalIncome.toLocaleString('en-IN')}</h2>
          <small>Recorded income</small>
        </div>

        <div className="transaction-summary-card">
          <div className="summary-icon expense-icon">
            <ArrowUpRight size={21} />
          </div>
          <span>Total Expenses</span>
          <h2>₹{totalExpenses.toLocaleString('en-IN')}</h2>
          <small>Recorded expenses</small>
        </div>

        <div className="transaction-summary-card">
          <div className="summary-icon count-icon">
            <Wallet size={21} />
          </div>
          <span>Total Transactions</span>
          <h2>{demoTransactions.length}</h2>
          <small>All recorded activity</small>
        </div>
      </div>

      <section className="transactions-table-card">
        <div className="transactions-table-heading">
          <div>
            <h2>Transaction History</h2>
            <p>Review your recent financial activity.</p>
          </div>
          <MoreHorizontal size={23} />
        </div>

        <div className="transaction-toolbar">
          <div className="transaction-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="transaction-filters">
            {['all', 'income', 'expense'].map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>TYPE</th>
                <th className="amount-column">AMOUNT</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((transaction) => {
                const Icon = transaction.icon

                return (
                  <tr key={transaction.id}>
                    <td>
                      <div className="transaction-name-cell">
                        <div className="transaction-row-icon">
                          <Icon size={19} />
                        </div>
                        <strong>{transaction.title}</strong>
                      </div>
                    </td>
                    <td>{transaction.category}</td>
                    <td>{transaction.date}</td>
                    <td>
                      <span className={`transaction-type ${transaction.type}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className={`amount-column transaction-value ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'} ₹
                      {transaction.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )
              })}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-transactions">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Transactions
