
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Wallet,
  TrendingUp,
  PiggyBank,
  ShoppingBag,
  Car,
  Utensils,
  Dumbbell,
  PawPrint,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { apiRequest } from '../services/api'
import './Budgets.css'

const today = new Date()

const initialForm = {
  category: '',
  amount: '',
  period_month: today.getMonth() + 1,
  period_year: today.getFullYear(),
}

const categoryStyles = {
  Food: { icon: Utensils, color: '#9875f5' },
  'Food & Dining': { icon: Utensils, color: '#9875f5' },
  Transport: { icon: Car, color: '#6e9af5' },
  Shopping: { icon: ShoppingBag, color: '#d17af0' },
  Sports: { icon: Dumbbell, color: '#27c58b' },
  'Sports & Fitness': { icon: Dumbbell, color: '#27c58b' },
  Others: { icon: PawPrint, color: '#f2a65a' },
}

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

const monthName = (month) =>
  new Date(2000, month - 1, 1).toLocaleString('en-IN', {
    month: 'long',
  })

function Budgets() {
  const [budgets, setBudgets] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const [selectedMonth, setSelectedMonth] = useState(
    today.getMonth() + 1
  )
  const [selectedYear, setSelectedYear] = useState(
    today.getFullYear()
  )

  const fetchData = async () => {
    try {
      setError('')

      const [budgetData, transactionData] = await Promise.all([
        apiRequest('/budgets/'),
        apiRequest('/transactions/'),
      ])

      setBudgets(budgetData)
      setTransactions(transactionData)
    } catch (err) {
      setError(err.message || 'Unable to load budget information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const monthlyBudgets = useMemo(
    () =>
      budgets.filter(
        (budget) =>
          budget.period_month === Number(selectedMonth) &&
          budget.period_year === Number(selectedYear)
      ),
    [budgets, selectedMonth, selectedYear]
  )

  const categoryBudgets = useMemo(
    () =>
      monthlyBudgets.map((budget) => {
        const spent = transactions
          .filter((transaction) => {
            if (transaction.transaction_type !== 'expense') {
              return false
            }

            if (transaction.category !== budget.category) {
              return false
            }

            const [year, month] = transaction.transaction_date
              .split('-')
              .map(Number)

            return (
              month === budget.period_month &&
              year === budget.period_year
            )
          })
          .reduce((sum, transaction) => {
            return sum + Number(transaction.amount)
          }, 0)

        return { ...budget, spent }
      }),
    [monthlyBudgets, transactions]
  )

  const totalLimit = categoryBudgets.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  )

  const totalSpent = categoryBudgets.reduce(
    (sum, item) => sum + item.spent,
    0
  )

  const remaining = totalLimit - totalSpent

  const percentage =
    totalLimit > 0
      ? Math.round((totalSpent / totalLimit) * 100)
      : 0

  const openAddForm = () => {
    setEditingId(null)
    setFormData({
      ...initialForm,
      period_month: Number(selectedMonth),
      period_year: Number(selectedYear),
    })
    setError('')
    setShowForm(true)
  }

  const openEditForm = (budget) => {
    setEditingId(budget.id)
    setFormData({
      category: budget.category,
      amount: budget.amount,
      period_month: budget.period_month,
      period_year: budget.period_year,
    })
    setError('')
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
      [name]:
        name === 'period_month' || name === 'period_year'
          ? Number(value)
          : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')

      const payload = {
        category: formData.category.trim(),
        amount: Number(formData.amount).toFixed(2),
        period_month: Number(formData.period_month),
        period_year: Number(formData.period_year),
      }

      await apiRequest(
        editingId ? `/budgets/${editingId}` : '/budgets/',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      )

      setSelectedMonth(payload.period_month)
      setSelectedYear(payload.period_year)

      closeForm()
      await fetchData()
    } catch (err) {
      setError(err.message || 'Unable to save budget.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (budget) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${budget.category} budget?`
    )

    if (!confirmed) return

    try {
      setError('')

      await apiRequest(`/budgets/${budget.id}`, {
        method: 'DELETE',
      })

      await fetchData()
    } catch (err) {
      setError(err.message || 'Unable to delete budget.')
    }
  }

  return (
    <div className="budgets-page">
      <div className="budgets-header">
        <div>
          <span className="page-eyebrow">MONEY MANAGEMENT</span>
          <h1>Budgets</h1>
          <p>Plan your spending and stay in control of your finances.</p>
        </div>

        <button
          className="add-budget-btn"
          type="button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Create Budget
        </button>
      </div>

      {error && (
        <p className="budget-error" role="alert">
          {error}
        </p>
      )}

      <div className="budget-period-controls">
        <label htmlFor="budget-month">Month</label>
        <select
          id="budget-month"
          value={selectedMonth}
          onChange={(event) =>
            setSelectedMonth(Number(event.target.value))
          }
        >
          {Array.from({ length: 12 }, (_, index) => index + 1).map(
            (month) => (
              <option key={month} value={month}>
                {monthName(month)}
              </option>
            )
          )}
        </select>

        <label htmlFor="budget-year">Year</label>
        <input
          id="budget-year"
          type="number"
          min="2020"
          max="2100"
          value={selectedYear}
          onChange={(event) =>
            setSelectedYear(Number(event.target.value))
          }
        />
      </div>

      {loading ? (
        <p className="budget-message">Loading budgets...</p>
      ) : (
        <>
          <div className="budget-summary-grid">
            <div className="budget-summary-card">
              <div className="budget-summary-icon purple">
                <Wallet size={21} />
              </div>
              <span>Total Budget</span>
              <h2>{formatCurrency(totalLimit)}</h2>
              <small>Monthly allocation</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon red">
                <TrendingUp size={21} />
              </div>
              <span>Total Spent</span>
              <h2>{formatCurrency(totalSpent)}</h2>
              <small>{percentage}% of total budget used</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon green">
                <PiggyBank size={21} />
              </div>
              <span>Remaining Budget</span>
              <h2>{formatCurrency(remaining)}</h2>
              <small>Available to spend</small>
            </div>
          </div>

          <section className="overall-budget-card">
            <div className="overall-budget-heading">
              <div>
                <h2>Overall Budget Progress</h2>
                <p>Your monthly spending overview</p>
              </div>
              <span className="budget-period">
                {monthName(Number(selectedMonth))} {selectedYear}
              </span>
            </div>

            <div className="overall-budget-amounts">
              <div>
                <strong>{formatCurrency(totalSpent)}</strong>
                <span> spent</span>
              </div>
              <span>of {formatCurrency(totalLimit)}</span>
            </div>

            <div className="overall-budget-track">
              <div
                style={{
                  width: `${Math.min(percentage, 100)}%`,
                  background:
                    percentage > 100
                      ? '#f16d78'
                      : undefined,
                }}
              />
            </div>

            <div className="overall-budget-footer">
              <span>{percentage}% used</span>
              <span>{formatCurrency(remaining)} remaining</span>
            </div>
          </section>

          <section className="category-budgets-card">
            <div className="category-budgets-heading">
              <div>
                <h2>Category Budgets</h2>
                <p>Track spending limits for each category.</p>
              </div>
            </div>

            <div className="budget-category-list">
              {categoryBudgets.map((budget) => {
                const style = categoryStyles[budget.category] || {
                  icon: Wallet,
                  color: '#9875f5',
                }

                const Icon = style.icon

                const used =
                  Number(budget.amount) > 0
                    ? Math.round(
                        (budget.spent / Number(budget.amount)) * 100
                      )
                    : 0

                const categoryRemaining =
                  Number(budget.amount) - budget.spent

                return (
                  <div className="budget-category-item" key={budget.id}>
                    <div className="budget-category-top">
                      <div className="budget-category-info">
                        <div
                          className="budget-category-icon"
                          style={{ color: style.color }}
                        >
                          <Icon size={20} />
                        </div>
                        <div>
                          <h3>{budget.category}</h3>
                          <p>{used}% of budget used</p>
                        </div>
                      </div>

                      <div className="budget-category-amount">
                        <strong>{formatCurrency(budget.spent)}</strong>
                        <span> / {formatCurrency(budget.amount)}</span>
                      </div>
                    </div>

                    <div className="category-budget-track">
                      <div
                        style={{
                          width: `${Math.min(used, 100)}%`,
                          backgroundColor:
                            used > 100 ? '#f16d78' : style.color,
                        }}
                      />
                    </div>

                    <div className="budget-category-bottom">
                      <span>
                        Spent: {formatCurrency(budget.spent)}
                      </span>
                      <span>
                        Remaining: {formatCurrency(categoryRemaining)}
                      </span>
                    </div>

                    <div className="budget-row-actions">
                      <button
                        type="button"
                        onClick={() => openEditForm(budget)}
                        aria-label={`Edit ${budget.category} budget`}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(budget)}
                        aria-label={`Delete ${budget.category} budget`}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}

              {categoryBudgets.length === 0 && (
                <div className="budget-empty-state">
                  <Wallet size={30} />
                  <h3>No budgets for this month</h3>
                  <p>
                    Create a category budget to start tracking your
                    spending.
                  </p>
                  <button
                    type="button"
                    onClick={openAddForm}
                  >
                    <Plus size={16} />
                    Create your first budget
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {showForm && (
        <div className="budget-modal-overlay">
          <div
            className="budget-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="budget-modal-title"
          >
            <div className="budget-modal-header">
              <div>
                <h2 id="budget-modal-title">
                  {editingId ? 'Edit Budget' : 'Create Budget'}
                </h2>
                <p>
                  {editingId
                    ? 'Update your budget details.'
                    : 'Set a spending limit for a category.'}
                </p>
              </div>

              <button
                type="button"
                className="budget-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <p className="budget-error" role="alert">
                  {error}
                </p>
              )}

              <div className="budget-form-group">
                <label htmlFor="budget-category">Category</label>
                <input
                  id="budget-category"
                  name="category"
                  type="text"
                  maxLength="50"
                  placeholder="e.g. Food, Transport, Shopping"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="budget-form-group">
                <label htmlFor="budget-amount">Budget Amount (₹)</label>
                <input
                  id="budget-amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 5000"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="budget-form-row">
                <div className="budget-form-group">
                  <label htmlFor="budget-form-month">Month</label>
                  <select
                    id="budget-form-month"
                    name="period_month"
                    value={formData.period_month}
                    onChange={handleInputChange}
                    required
                  >
                    {Array.from(
                      { length: 12 },
                      (_, index) => index + 1
                    ).map((month) => (
                      <option key={month} value={month}>
                        {monthName(month)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="budget-form-group">
                  <label htmlFor="budget-form-year">Year</label>
                  <input
                    id="budget-form-year"
                    name="period_year"
                    type="number"
                    min="2020"
                    max="2100"
                    value={formData.period_year}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="budget-form-actions">
                <button
                  type="button"
                  className="budget-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="budget-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Budget'
                      : 'Save Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Budgets
