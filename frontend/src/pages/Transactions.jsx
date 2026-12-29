
import { useEffect, useMemo, useState } from 'react'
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
  Pencil,
  Trash2,
  X,
  ArrowUpDown,
  Filter,
  CalendarDays,
} from 'lucide-react'
import { apiRequest } from '../services/api'
import './Transactions.css'

const initialForm = {
  title: '',
  amount: '',
  category: '',
  transaction_type: 'expense',
  transaction_date: new Date().toISOString().split('T')[0],
  description: '',
}

const categoryIcons = {
  Food: Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  Income: Wallet,
  Sports: Dumbbell,
}

function formatDate(dateValue) {
  if (!dateValue) return '-'

  const [year, month, day] = dateValue.split('-').map(Number)
  const transactionDate = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  const difference = Math.round(
    (today - transactionDate) / (1000 * 60 * 60 * 24)
  )

  if (difference === 0) return 'Today'
  if (difference === 1) return 'Yesterday'
  if (difference > 1 && difference < 7) {
    return `${difference} days ago`
  }

  return transactionDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  // Day 8 filtering and sorting states
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const fetchTransactions = async () => {
    try {
      setError('')
      const data = await apiRequest('/transactions/')
      setTransactions(data)
    } catch (err) {
      setError(err.message || 'Unable to load transactions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  // Automatically collect available categories
  const categories = useMemo(() => {
    return [...new Set(
      transactions
        .map((item) => item.category)
        .filter(Boolean)
    )].sort()
  }, [transactions])

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    const result = transactions.filter((transaction) => {
      const matchesSearch =
        transaction.title.toLowerCase().includes(search.toLowerCase()) ||
        transaction.category.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' ||
        transaction.transaction_type === filter

      const matchesCategory =
        categoryFilter === 'all' ||
        transaction.category === categoryFilter

      const matchesDateFrom =
        !dateFrom ||
        transaction.transaction_date >= dateFrom

      const matchesDateTo =
        !dateTo ||
        transaction.transaction_date <= dateTo

      return (
        matchesSearch &&
        matchesFilter &&
        matchesCategory &&
        matchesDateFrom &&
        matchesDateTo
      )
    })

    result.sort((a, b) => {
      if (sortBy === 'amount-asc') {
        return Number(a.amount) - Number(b.amount)
      }

      if (sortBy === 'amount-desc') {
        return Number(b.amount) - Number(a.amount)
      }

      if (sortBy === 'date-asc') {
        return a.transaction_date.localeCompare(
          b.transaction_date
        )
      }

      return b.transaction_date.localeCompare(
        a.transaction_date
      )
    })

    return result
  }, [
    transactions,
    search,
    filter,
    categoryFilter,
    dateFrom,
    dateTo,
    sortBy,
  ])

  const totalIncome = transactions
    .filter((item) => item.transaction_type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const totalExpenses = transactions
    .filter((item) => item.transaction_type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const clearFilters = () => {
    setSearch('')
    setFilter('all')
    setCategoryFilter('all')
    setDateFrom('')
    setDateTo('')
    setSortBy('date-desc')
  }

  const openAddForm = () => {
    setEditingId(null)
    setFormData({
      ...initialForm,
      transaction_date: new Date().toISOString().split('T')[0],
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const openEditForm = (transaction) => {
    setEditingId(transaction.id)
    setFormData({
      title: transaction.title,
      amount: transaction.amount,
      category: transaction.category,
      transaction_type: transaction.transaction_type,
      transaction_date: transaction.transaction_date,
      description: transaction.description || '',
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(initialForm)
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        category: formData.category.trim(),
        transaction_type: formData.transaction_type,
        transaction_date: formData.transaction_date,
        description: formData.description.trim() || null,
      }

      const endpoint = editingId
        ? `/transactions/${editingId}`
        : '/transactions/'

      await apiRequest(endpoint, {
  method: editingId ? 'PUT' : 'POST',
  body: JSON.stringify(payload),
})

setSuccess(
  editingId
    ? 'Transaction updated successfully!'
    : 'Transaction added successfully!'
)

closeForm()
await fetchTransactions()
    } catch (err) {
      setError(err.message || 'Unable to save transaction.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (transaction) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${transaction.title}"?`
    )

    if (!confirmed) return

    try {
      setError('')

      await apiRequest(`/transactions/${transaction.id}`, {
  method: 'DELETE',
})

setSuccess('Transaction deleted successfully!')
await fetchTransactions()
    } catch (err) {
      setError(err.message || 'Unable to delete transaction.')
    }
  }

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <span className="page-eyebrow">
            FINANCIAL MANAGEMENT
          </span>
          <h1>Transactions</h1>
          <p>Manage and track all your income and expenses.</p>
        </div>

        <button
          className="add-transaction-btn"
          type="button"
          onClick={openAddForm}
        >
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
          <h2>{transactions.length}</h2>
          <small>All recorded activity</small>
        </div>
      </div>

      {error && !showForm && (
        <p className="transaction-error" role="alert">
          {error}
        </p>
      )}
      {success && (
  <p className="transaction-success" role="status">
    {success}
  </p>
)}

      <section className="transactions-table-card">
        <div className="transactions-table-heading">
          <div>
            <h2>Transaction History</h2>
            <p>Review your recent financial activity.</p>
          </div>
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

        {/* Day 8 filtering and sorting controls */}
        <div className="transaction-advanced-filters">
          <div className="transaction-filter-control">
            <label htmlFor="category-filter">
              <Filter size={15} />
              Category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="transaction-filter-control">
            <label htmlFor="date-from">
              <CalendarDays size={15} />
              From Date
            </label>
            <input
              id="date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </div>

          <div className="transaction-filter-control">
            <label htmlFor="date-to">
              <CalendarDays size={15} />
              To Date
            </label>
            <input
              id="date-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </div>

          <div className="transaction-filter-control">
            <label htmlFor="transaction-sort">
              <ArrowUpDown size={15} />
              Sort By
            </label>
            <select
              id="transaction-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>

          <button
            type="button"
            className="transaction-clear-filters"
            onClick={clearFilters}
          >
            <X size={15} />
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p className="transaction-message">
            Loading transactions...
          </p>
        ) : (
          <div className="transactions-table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th className="amount-column">AMOUNT</th>
                  <th className="transaction-actions-heading">
                    ACTIONS
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => {
                  const Icon =
                    categoryIcons[transaction.category] || Wallet

                  const type = transaction.transaction_type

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

                      <td>
                        {formatDate(transaction.transaction_date)}
                      </td>

                      <td>
                        <span className={`transaction-type ${type}`}>
                          {type}
                        </span>
                      </td>

                      <td
                        className={`amount-column transaction-value ${type}`}
                      >
                        {type === 'income' ? '+' : '-'} ₹
                        {Number(transaction.amount).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <div className="transaction-row-actions">
                          <button
                            type="button"
                            title="Edit transaction"
                            aria-label={`Edit ${transaction.title}`}
                            onClick={() => openEditForm(transaction)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete transaction"
                            aria-label={`Delete ${transaction.title}`}
                            onClick={() => handleDelete(transaction)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-transactions">
                      {transactions.length === 0
                        ? 'No transactions yet. Add your first transaction!'
                        : 'No transactions match your selected filters.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="transaction-modal-overlay">
          <div
            className="transaction-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-modal-title"
          >
            <div className="transaction-modal-header">
              <div>
                <h2 id="transaction-modal-title">
                  {editingId ? 'Edit Transaction' : 'Add Transaction'}
                </h2>
                <p>
                  {editingId
                    ? 'Update your transaction details.'
                    : 'Enter the details of your income or expense.'}
                </p>
              </div>

              <button
                type="button"
                className="transaction-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <p className="transaction-error" role="alert">
                  {error}
                </p>
              )}

              <div className="transaction-form-group">
                <label htmlFor="transaction-title">Title</label>
                <input
                  id="transaction-title"
                  name="title"
                  type="text"
                  maxLength="100"
                  placeholder="e.g. Grocery shopping"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="transaction-form-row">
                <div className="transaction-form-group">
                  <label htmlFor="transaction-amount">
                    Amount (₹)
                  </label>
                  <input
                    id="transaction-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="transaction-form-group">
                  <label htmlFor="transaction-type">Type</label>
                  <select
                    id="transaction-type"
                    name="transaction_type"
                    value={formData.transaction_type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="transaction-form-group">
                <label htmlFor="transaction-category">
                  Category
                </label>
                <input
                  id="transaction-category"
                  name="category"
                  type="text"
                  maxLength="50"
                  placeholder="e.g. Food, Transport, Shopping"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="transaction-form-group">
                <label htmlFor="transaction-date">Date</label>
                <input
                  id="transaction-date"
                  name="transaction_date"
                  type="date"
                  value={formData.transaction_date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="transaction-form-group">
                <label htmlFor="transaction-description">
                  Description (Optional)
                </label>
                <textarea
                  id="transaction-description"
                  name="description"
                  rows="3"
                  placeholder="Add additional details..."
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div className="transaction-form-actions">
                <button
                  type="button"
                  className="transaction-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="transaction-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Transaction'
                      : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Transactions
