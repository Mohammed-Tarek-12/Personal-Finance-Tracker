import { useState, useEffect } from 'react'
import { API } from '../context/AuthContext'
import { Users, ArrowLeftRight, PiggyBank, Shield, Trash2 } from 'lucide-react'

function StatBox({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon size={17} style={{ color }} />
        </div>
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      </div>
      <p className="text-3xl font-bold mono" style={{ color: 'var(--text-primary)' }}>{value}</p>
    </div>
  )
}

export default function AdminPage() {
  const [users, setUsers]     = useState([])
  const [txns, setTxns]       = useState([])
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('users')

  const load = async () => {
    setLoading(true)
    const [u, t, b] = await Promise.all([
      API.get('/users/admin/all').catch(() => ({ data: [] })),
      API.get('/transactions').catch(() => ({ data: [] })),
      API.get('/budgets').catch(() => ({ data: [] }))
    ])
    setUsers(Array.isArray(u.data) ? u.data : [])
    setTxns(Array.isArray(t.data) ? t.data : [])
    setBudgets(Array.isArray(b.data) ? b.data : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const deleteUser = async userId => {
    if (!confirm('Delete this user profile?')) return
    await API.delete(`/users/admin/${userId}`)
    load()
  }

  const TABS = [
    { id: 'users',        label: 'Users',        icon: Users },
    { id: 'transactions', label: 'Transactions',  icon: ArrowLeftRight },
    { id: 'budgets',      label: 'Budgets',       icon: PiggyBank },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(251,191,36,0.15)' }}>
          <Shield size={18} style={{ color: '#fbbf24' }} />
        </div>
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne' }}>Admin Panel</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>System-wide management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatBox icon={Users}          label="Total Users"        value={users.length}   color="#60a5fa" />
        <StatBox icon={ArrowLeftRight} label="Total Transactions"  value={txns.length}    color="var(--accent)" />
        <StatBox icon={PiggyBank}      label="Total Budgets"       value={budgets.length} color="#c084fc" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: tab === id ? 'rgba(251,191,36,0.15)' : 'var(--bg-secondary)',
              color: tab === id ? '#fbbf24' : 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-7 h-7 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          {/* Users tab */}
          {tab === 'users' && (
            <>
              <div className="grid text-xs font-semibold px-6 py-3 border-b"
                style={{ gridTemplateColumns: '1fr 1fr 120px 80px', color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                <span>NAME</span><span>EMAIL</span><span>ROLE</span><span className="text-right">ACTIONS</span>
              </div>
              {users.length === 0 ? (
                <div className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No user profiles found</div>
              ) : users.map(u => (
                <div key={u.id} className="grid px-6 py-4 border-b items-center hover:opacity-80"
                  style={{ gridTemplateColumns: '1fr 1fr 120px 80px', borderColor: 'var(--border)' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{u.firstName} {u.lastName}</span>
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{u.email}</span>
                  <span className="text-xs px-2 py-1 rounded-lg w-fit" style={{
                    background: u.role === 'ADMIN' ? 'rgba(251,191,36,0.15)' : 'rgba(74,222,128,0.12)',
                    color: u.role === 'ADMIN' ? '#fbbf24' : 'var(--accent)'
                  }}>{u.role}</span>
                  <div className="flex justify-end">
                    <button onClick={() => deleteUser(u.userId)} className="hover:opacity-70" style={{ color: 'var(--danger)' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Transactions tab */}
          {tab === 'transactions' && (
            <>
              <div className="grid text-xs font-semibold px-6 py-3 border-b"
                style={{ gridTemplateColumns: '1fr 100px 120px 100px 80px', color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                <span>DESCRIPTION</span><span>USER ID</span><span>DATE</span><span>TYPE</span><span className="text-right">AMOUNT</span>
              </div>
              {txns.length === 0 ? (
                <div className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No transactions</div>
              ) : txns.map(t => (
                <div key={t.id} className="grid px-6 py-4 border-b items-center"
                  style={{ gridTemplateColumns: '1fr 100px 120px 100px 80px', borderColor: 'var(--border)' }}>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{t.description}</span>
                  <span className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>#{t.userId}</span>
                  <span className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>{t.transactionDate}</span>
                  <span className="text-xs" style={{ color: t.type === 'INCOME' ? 'var(--accent)' : 'var(--danger)' }}>{t.type}</span>
                  <span className="text-sm mono text-right font-semibold" style={{ color: t.type === 'INCOME' ? 'var(--accent)' : 'var(--danger)' }}>
                    ${parseFloat(t.amount).toFixed(2)}
                  </span>
                </div>
              ))}
            </>
          )}

          {/* Budgets tab */}
          {tab === 'budgets' && (
            <>
              <div className="grid text-xs font-semibold px-6 py-3 border-b"
                style={{ gridTemplateColumns: '1fr 100px 120px 100px 80px', color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                <span>NAME</span><span>USER ID</span><span>CATEGORY</span><span>LIMIT</span><span>STATUS</span>
              </div>
              {budgets.length === 0 ? (
                <div className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No budgets</div>
              ) : budgets.map(b => (
                <div key={b.id} className="grid px-6 py-4 border-b items-center"
                  style={{ gridTemplateColumns: '1fr 100px 120px 100px 80px', borderColor: 'var(--border)' }}>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{b.name}</span>
                  <span className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>#{b.userId}</span>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{b.category}</span>
                  <span className="text-sm mono" style={{ color: 'var(--text-primary)' }}>${parseFloat(b.limitAmount).toFixed(0)}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full w-fit" style={{
                    background: b.status === 'EXCEEDED' ? 'rgba(248,113,113,0.12)' : 'rgba(74,222,128,0.12)',
                    color: b.status === 'EXCEEDED' ? 'var(--danger)' : 'var(--accent)'
                  }}>{b.status}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
