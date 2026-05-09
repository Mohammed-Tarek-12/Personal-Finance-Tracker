import { useState, useEffect } from 'react'
import { API } from '../context/AuthContext'
import { useAuth } from '../context/AuthContext'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react'

const COLORS = ['#4ade80','#22c55e','#fbbf24','#f87171','#60a5fa','#c084fc','#34d399','#fb923c']

function StatCard({ icon: Icon, label, value, trend, color }) {
  return (
    <div className="rounded-2xl p-6 border fade-up" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon size={18} style={{ color }} />
        </div>
        {trend !== undefined && (
          <span className="text-xs px-2 py-1 rounded-full mono" style={{
            background: trend >= 0 ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)',
            color: trend >= 0 ? 'var(--accent)' : 'var(--danger)'
          }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      <p className="text-2xl font-bold mono" style={{ color: 'var(--text-primary)' }}>
        ${parseFloat(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      API.get('/transactions/summary').catch(() => ({ data: {} })),
      API.get('/transactions?limit=10').catch(() => ({ data: [] }))
    ]).then(([s, t]) => {
      setSummary(s.data)
      setTransactions(Array.isArray(t.data) ? t.data.slice(0, 8) : [])
    }).finally(() => setLoading(false))
  }, [])

  const pieData = summary?.expensesByCategory
    ? Object.entries(summary.expensesByCategory).map(([name, value]) => ({ name, value: parseFloat(value) }))
    : []

  const recentChartData = transactions.slice().reverse().map((t, i) => ({
    name: t.transactionDate || `T${i+1}`,
    amount: parseFloat(t.amount),
    type: t.type
  }))

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne' }}>
          Good day, {user?.firstName} 👋
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>Here's your financial overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Wallet}      label="Net Balance"    value={summary?.netBalance}     color="var(--accent)" />
        <StatCard icon={TrendingUp}  label="Total Income"   value={summary?.totalIncome}    color="#4ade80" trend={4.2} />
        <StatCard icon={TrendingDown} label="Total Expenses" value={summary?.totalExpenses} color="var(--danger)" trend={-1.8} />
        <StatCard icon={Target}      label="Transactions"   value={summary?.transactionCount || 0} color="#60a5fa" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="lg:col-span-2 rounded-2xl p-6 border" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          <h2 className="text-lg font-bold mb-6" style={{ fontFamily: 'Syne' }}>Recent Activity</h2>
          {recentChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={recentChartData}>
                <defs>
                  <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#4ade80" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                <Area type="monotone" dataKey="amount" stroke="#4ade80" fill="url(#greenGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-secondary)' }}>
              No transactions yet
            </div>
          )}
        </div>

        {/* Pie chart */}
        <div className="rounded-2xl p-6 border" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          <h2 className="text-lg font-bold mb-6" style={{ fontFamily: 'Syne' }}>Expenses by Category</h2>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-1.5">
                {pieData.slice(0, 4).map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                    </div>
                    <span className="mono" style={{ color: 'var(--text-primary)' }}>${d.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              No expense data
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="rounded-2xl border" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'Syne' }}>Recent Transactions</h2>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {transactions.length > 0 ? transactions.map(t => (
            <div key={t.id} className="px-6 py-3 flex items-center justify-between hover:opacity-80 transition-opacity">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{t.description}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{t.category} · {t.transactionDate}</p>
              </div>
              <span className="mono text-sm font-semibold" style={{ color: t.type === 'INCOME' ? 'var(--accent)' : 'var(--danger)' }}>
                {t.type === 'INCOME' ? '+' : '-'}${parseFloat(t.amount).toFixed(2)}
              </span>
            </div>
          )) : (
            <div className="px-6 py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              No transactions yet. Add your first one!
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
