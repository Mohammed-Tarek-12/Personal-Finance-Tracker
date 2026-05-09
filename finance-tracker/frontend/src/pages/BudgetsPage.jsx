import { useState, useEffect } from 'react'
import { API } from '../context/AuthContext'
import { Plus, Trash2, X, Check, AlertTriangle } from 'lucide-react'

const CATEGORIES = [
  'FOOD','TRANSPORT','HOUSING','UTILITIES','HEALTHCARE',
  'ENTERTAINMENT','EDUCATION','SHOPPING','TRAVEL','SAVINGS',
  'INSURANCE','TAXES','OTHER'
]

const EMPTY = {
  name: '', category: 'FOOD', limitAmount: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
}

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 14, outline: 'none',
  background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)'
}

function ProgressBar({ pct, status }) {
  const color = status === 'EXCEEDED' ? 'var(--danger)' : pct > 80 ? 'var(--warning)' : 'var(--accent)'
  return (
    <div className="mt-3">
      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
        <span>{pct.toFixed(1)}% used</span>
        {status === 'EXCEEDED' && (
          <span className="flex items-center gap-1" style={{ color: 'var(--danger)' }}>
            <AlertTriangle size={11} /> Over budget
          </span>
        )}
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-card)' }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
      </div>
    </div>
  )
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)
  const [spentModal, setSpentModal] = useState(null)
  const [spentVal, setSpentVal] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await API.get(`/budgets${activeOnly ? '?activeOnly=true' : ''}`)
      setBudgets(Array.isArray(data) ? data : [])
    } catch { setBudgets([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [activeOnly])

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await API.post('/budgets', form)
      setShowModal(false); load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create budget')
    } finally { setSaving(false) }
  }

  const updateSpent = async () => {
    if (!spentModal || !spentVal) return
    await API.patch(`/budgets/${spentModal.id}/spent`, { spentAmount: parseFloat(spentVal) })
    setSpentModal(null); setSpentVal(''); load()
  }

  const remove = async id => {
    if (!confirm('Delete this budget?')) return
    await API.delete(`/budgets/${id}`)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne' }}>Budgets</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{budgets.length} budgets tracked</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setActiveOnly(v => !v)}
            className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: activeOnly ? 'rgba(74,222,128,0.15)' : 'var(--bg-secondary)',
              color: activeOnly ? 'var(--accent)' : 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}>
            {activeOnly ? 'Active only' : 'All budgets'}
          </button>
          <button onClick={() => { setForm(EMPTY); setShowModal(true) }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--accent)', color: '#0a0f0d' }}>
            <Plus size={16} /> New Budget
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-2xl border p-16 text-center" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No budgets yet. Create your first budget to start tracking spending.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map(b => (
            <div key={b.id} className="rounded-2xl border p-6 fade-up" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-bold text-base" style={{ fontFamily: 'Syne' }}>{b.name}</h3>
                <button onClick={() => remove(b.id)} className="hover:opacity-70" style={{ color: 'var(--danger)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-lg" style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                {b.category}
              </span>

              <div className="mt-4 space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-2xl font-bold mono" style={{ color: 'var(--text-primary)' }}>
                    ${parseFloat(b.spentAmount).toFixed(0)}
                  </span>
                  <span className="text-sm mono" style={{ color: 'var(--text-secondary)' }}>
                    / ${parseFloat(b.limitAmount).toFixed(0)}
                  </span>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  ${parseFloat(b.remainingAmount).toFixed(2)} remaining
                </p>
              </div>

              <ProgressBar pct={b.percentageUsed || 0} status={b.status} />

              <div className="mt-4 flex items-center justify-between">
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {b.startDate} → {b.endDate}
                </div>
                <button onClick={() => { setSpentModal(b); setSpentVal(b.spentAmount) }}
                  className="text-xs px-3 py-1.5 rounded-lg hover:opacity-80 transition-opacity"
                  style={{ background: 'rgba(74,222,128,0.1)', color: 'var(--accent)' }}>
                  Update spent
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={() => setShowModal(false)}>
          <div className="w-full max-w-md rounded-2xl border p-6" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ fontFamily: 'Syne' }}>New Budget</h2>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-secondary)' }}><X size={20} /></button>
            </div>
            {error && <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--danger)' }}>{error}</div>}
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Budget Name</label>
                <input name="name" value={form.name} onChange={handle} required style={inputStyle} placeholder="e.g. Monthly Groceries" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Category</label>
                  <select name="category" value={form.category} onChange={handle} style={inputStyle}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Limit ($)</label>
                  <input name="limitAmount" type="number" step="0.01" min="1" value={form.limitAmount} onChange={handle} required style={inputStyle} placeholder="500.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Start Date</label>
                  <input name="startDate" type="date" value={form.startDate} onChange={handle} required style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>End Date</label>
                  <input name="endDate" type="date" value={form.endDate} onChange={handle} required style={inputStyle} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                  style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                  style={{ background: 'var(--accent)', color: '#0a0f0d', opacity: saving ? 0.7 : 1 }}>
                  <Check size={15} /> {saving ? 'Saving…' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update spent modal */}
      {spentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={() => setSpentModal(null)}>
          <div className="w-full max-w-sm rounded-2xl border p-6" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }} onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Syne' }}>Update Spent — {spentModal.name}</h2>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>Amount spent ($)</label>
            <input type="number" step="0.01" min="0" value={spentVal} onChange={e => setSpentVal(e.target.value)} style={{ ...inputStyle, marginBottom: 16 }} />
            <div className="flex gap-3">
              <button onClick={() => setSpentModal(null)} className="flex-1 py-2.5 rounded-xl text-sm"
                style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>Cancel</button>
              <button onClick={updateSpent} className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: 'var(--accent)', color: '#0a0f0d' }}>Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
