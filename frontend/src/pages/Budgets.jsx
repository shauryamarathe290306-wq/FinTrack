
import { useState } from 'react'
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
  MoreHorizontal,
} from 'lucide-react'
import './Budgets.css'

const initialBudgets = [
  { id: 1, name: 'Food & Dining', spent: 3500, limit: 6000, icon: Utensils, color: '#9875f5' },
  { id: 2, name: 'Transport', spent: 1800, limit: 4000, icon: Car, color: '#6e9af5' },
  { id: 3, name: 'Shopping', spent: 2800, limit: 5000, icon: ShoppingBag, color: '#d17af0' },
  { id: 4, name: 'Sports & Fitness', spent: 1200, limit: 3000, icon: Dumbbell, color: '#27c58b' },
  { id: 5, name: 'Others', spent: 900, limit: 2000, icon: PawPrint, color: '#f2a65a' },
]

function Budgets() {
  const [budgets] = useState(initialBudgets)

  const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0)
  const totalSpent = budgets.reduce((sum, item) => sum + item.spent, 0)
  const remaining = totalLimit - totalSpent
  const percentage = Math.round((totalSpent / totalLimit) * 100)

  return (
    <div className="budgets-page">
      <div className="budgets-header">
        <div>
          <span className="page-eyebrow">MONEY MANAGEMENT</span>
          <h1>Budgets</h1>
          <p>Plan your spending and stay in control of your finances.</p>
        </div>

        <button className="add-budget-btn" type="button" disabled>
          <Plus size={18} />
          Create Budget
        </button>
      </div>

      <div className="budget-summary-grid">
        <div className="budget-summary-card">
          <div className="budget-summary-icon purple">
            <Wallet size={21} />
          </div>
          <span>Total Budget</span>
          <h2>₹{totalLimit.toLocaleString('en-IN')}</h2>
          <small>Monthly allocation</small>
        </div>

        <div className="budget-summary-card">
          <div className="budget-summary-icon red">
            <TrendingUp size={21} />
          </div>
          <span>Total Spent</span>
          <h2>₹{totalSpent.toLocaleString('en-IN')}</h2>
          <small>{percentage}% of total budget used</small>
        </div>

        <div className="budget-summary-card">
          <div className="budget-summary-icon green">
            <PiggyBank size={21} />
          </div>
          <span>Remaining Budget</span>
          <h2>₹{remaining.toLocaleString('en-IN')}</h2>
          <small>Available to spend</small>
        </div>
      </div>

      <section className="overall-budget-card">
        <div className="overall-budget-heading">
          <div>
            <h2>Overall Budget Progress</h2>
            <p>Your monthly spending overview</p>
          </div>
          <span className="budget-period">December 2026</span>
        </div>

        <div className="overall-budget-amounts">
          <div>
            <strong>₹{totalSpent.toLocaleString('en-IN')}</strong>
            <span> spent</span>
          </div>
          <span>of ₹{totalLimit.toLocaleString('en-IN')}</span>
        </div>

        <div className="overall-budget-track">
          <div style={{ width: `${percentage}%` }} />
        </div>

        <div className="overall-budget-footer">
          <span>{percentage}% used</span>
          <span>₹{remaining.toLocaleString('en-IN')} remaining</span>
        </div>
      </section>

      <section className="category-budgets-card">
        <div className="category-budgets-heading">
          <div>
            <h2>Category Budgets</h2>
            <p>Track spending limits for each category.</p>
          </div>
          <MoreHorizontal size={23} />
        </div>

        <div className="budget-category-list">
          {budgets.map((budget) => {
            const Icon = budget.icon
            const used = Math.round((budget.spent / budget.limit) * 100)

            return (
              <div className="budget-category-item" key={budget.id}>
                <div className="budget-category-top">
                  <div className="budget-category-info">
                    <div
                      className="budget-category-icon"
                      style={{ color: budget.color }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3>{budget.name}</h3>
                      <p>{used}% of budget used</p>
                    </div>
                  </div>

                  <div className="budget-category-amount">
                    <strong>₹{budget.spent.toLocaleString('en-IN')}</strong>
                    <span> / ₹{budget.limit.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="category-budget-track">
                  <div
                    style={{
                      width: `${used}%`,
                      backgroundColor: budget.color,
                    }}
                  />
                </div>

                <div className="budget-category-bottom">
                  <span>Spent: ₹{budget.spent.toLocaleString('en-IN')}</span>
                  <span>
                    Remaining: ₹{(budget.limit - budget.spent).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default Budgets
