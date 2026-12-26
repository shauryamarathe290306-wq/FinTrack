
import { useState } from 'react'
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
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react'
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

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const lineData = {
  labels: months,
  datasets: [
    {
      label: 'Income',
      data: [35, 22, 40, 30, 55, 35, 25, 43, 28, 50, 35, 58],
      borderColor: '#9875f5',
      backgroundColor: 'rgba(152,117,245,0.12)',
      fill: true,
      tension: 0.4,
    },
    {
      label: 'Expenses',
      data: [25, 42, 32, 50, 48, 28, 38, 22, 30, 65, 30, 48],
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
      labels: { usePointStyle: true, boxWidth: 8, color: '#929bb4' },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#929bb4' },
      border: { display: false },
    },
    y: {
      grid: { color: 'rgba(145,155,180,0.12)' },
      ticks: { color: '#929bb4' },
      border: { display: false },
    },
  },
}

const barData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      label: 'Expenses',
      data: [180, 90, 280, 420, 170, 310, 220],
      backgroundColor: '#9169ef',
      borderRadius: 7,
      barThickness: 18,
    },
  ],
}

const categoryData = {
  labels: ['Food', 'Transport', 'Shopping', 'Sports', 'Others'],
  datasets: [
    {
      data: [35, 20, 18, 12, 15],
      backgroundColor: ['#9875f5', '#6e8cf5', '#d17af0', '#42c9a0', '#f2a65a'],
      borderWidth: 0,
      hoverOffset: 7,
    },
  ],
}

function Analytics() {
  const [period, setPeriod] = useState('Yearly')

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

      <div className="analytics-summary">
        <div className="analytics-summary-card">
          <div className="analytics-summary-icon purple">
            <Wallet size={21} />
          </div>
          <span>Total Income</span>
          <h2>₹60,000</h2>
          <small><TrendingUp size={14} /> Financial inflow</small>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon red">
            <TrendingDown size={21} />
          </div>
          <span>Total Expenses</span>
          <h2>₹14,750</h2>
          <small>Recorded spending</small>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon green">
            <PiggyBank size={21} />
          </div>
          <span>Net Savings</span>
          <h2>₹45,250</h2>
          <small>Income minus expenses</small>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon blue">
            <TrendingUp size={21} />
          </div>
          <span>Savings Rate</span>
          <h2>75.4%</h2>
          <small>Of total income</small>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="analytics-card analytics-wide">
          <div className="analytics-card-heading">
            <div>
              <h2>Income vs Expenses</h2>
              <p>Monthly financial comparison</p>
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
            <Doughnut
              data={categoryData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: '#929bb4', padding: 15, usePointStyle: true },
                  },
                },
              }}
            />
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
            <Bar data={barData} options={chartOptions} />
          </div>
        </section>
      </div>
    </div>
  )
}

export default Analytics
