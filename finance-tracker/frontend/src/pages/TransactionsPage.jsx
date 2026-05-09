import { useState, useEffect } from 'react'
import { API } from '../context/AuthContext'
import { Plus, Trash2, Pencil, X, Check } from 'lucide-react'

const TYPES = ['INCOME','EXPENSE','TRANSFER']
const CATEGORIES = [
  'SALARY','FREELANCE','INVESTMENT','GIFT','OTHER_INCOME',
  'FOOD','TRANSPORT','HOUSING','UTILITIES','HEALTHCARE',
  'ENTERTAINMENT','EDUCATION','SHOPPING','TRAVEL','SAVINGS',
  'INSURANCE','TAXES','OTHER_EXPENSE'
]

const EMPTY = {
  amount: '', type: 'EXPENSE', category: 'FOOD',
  description: '', transactionDate: new Date().toISOString().split('T')[0], notes: ''
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border p-6"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ fontFamily: 'Syne' }}>{title}</h2>
          <button onClick={onClose} style={{ color: 'var(--text-secondary)' }} className="hover:opacity-70">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 14, outline: 'none',
  background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)'
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [filterType, setFilterType] = useState('ALL')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const url = filterType !== 'ALL' ? `/transactions?type=${filterType}` : '/transactions'
      const { data } = await API.get(url)
      setTransactions(Array.isArray(data) ? data : [])
    } catch { setTransactions([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filterType])

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const openAdd = () => { setForm(EMPTY); setEditingId(null); setShowModal(true) }

  const openEdit = t => {
    setForm({
      amount: t.amount, type: t.type, category: t.category,
      description: t.description, transactionDate: t.transactionDate, notes: t.notes || ''
    })
    setEditingId(t.id)
    setShowModal(true)
  }

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editingId) {
        await API.put(`/transactions/${editingId}`, form)
      } else {
        await API.post('/transactions', form)
      }
      setShowModal(false); load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save transaction')
    } finally { setSaving(false) }
  }

  const remove = async id => {
    if (!confirm('Delete this transaction?')) return
    await API.delete(`/transactions/${id}`)
    load()
  }

  const filtered = transactions

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne' }}>Transactions</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{filtered.length} records</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
          style={{ background: 'var(--accent)', color: '#0a0f0d' }}>
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {['ALL', ...TYPES].map(t => (
          <button key={t} onClick={() => setFilterType(t)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: filterType === t ? 'var(--accent)' : 'var(--bg-secondary)',
              color: filterType === t ? '#0a0f0d' : 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}>
            {t}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        <div className="grid text-xs font-semibold px-6 py-3 border-b"
          style={{ gridTemplateColumns: '1fr 120px 140px 100px 80px 80px', color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <span>DESCRIPTION</span><span>CATEGORY</span><span>DATE</span>
          <span>TYPE</span><span className="text-right">AMOUNT</span><span className="text-right">ACTIONS</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-7 h-7 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            No transactions yet. Add your first one!
          </div>
        ) : filtered.map(t => (
          <div key={t.id} className="grid px-6 py-4 border-b items-center hover:opacity-80 transition-opacity"
            style={{ gridTemplateColumns: '1fr 120px 140px 100px 80px 80px', borderColor: 'var(--border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{t.description}</p>
              {t.notes && <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>{t.notes}</p>}
            </div>
            <span className="text-xs px-2 py-1 rounded-lg w-fit" style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>{t.category}</span>
            <span className="text-sm mono" style={{ color: 'var(--text-secondary)' }}>{t.transactionDate}</span>
            <span className="text-xs px-2 py-1 rounded-lg w-fit" style={{
              background: t.type === 'INCOME' ? 'rgba(74,222,128,0.12)' : t.type === 'EXPENSE' ? 'rgba(248,113,113,0.12)' : 'rgba(96,165,250,0.12)',
              color: t.type === 'INCOME' ? 'var(--accent)' : t.type === 'EXPENSE' ? 'var(--danger)' : '#60a5fa'
            }}>{t.type}</span>
            <span className="text-sm font-semibold mono text-right" style={{
              color: t.type === 'INCOME' ? 'var(--accent)' : 'var(--danger)'
            }}>
              {t.type === 'INCOME' ? '+' : '-'}${parseFloat(t.amount).toFixed(2)}
            </span>
            <div className="flex gap-2 justify-end">
              <button onClick={() => openEdit(t)} className="hover:opacity-70 transition-opacity" style={{ color: 'var(--text-secondary)' }}>
                <Pencil size={14} />
              </button>
              <button onClick={() => remove(t.id)} className="hover:opacity-70 transition-opacity" style={{ color: 'var(--danger)' }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <Modal title={editingId ? 'Edit Transaction' : 'New Transaction'} onClose={() => setShowModal(false)}>
          {error && <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--danger)' }}>{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <Field label="Description">
              <input name="description" value={form.description} onChange={handle} required style={inputStyle} placeholder="e.g. Grocery shopping" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select name="type" value={form.type} onChange={handle} style={inputStyle}>
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Amount">
                <input name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={handle} required style={inputStyle} placeholder="0.00" />
              </Field>
            </div>
            <Field label="Category">
              <select name="category" value={form.category} onChange={handle} style={inputStyle}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Date">
              <input name="transactionDate" type="date" value={form.transactionDate} onChange={handle} required style={inputStyle} />
            </Field>
            <Field label="Notes (optional)">
              <input name="notes" value={form.notes} onChange={handle} style={inputStyle} placeholder="Any extra details" />
            </Field>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: 'var(--accent)', color: '#0a0f0d', opacity: saving ? 0.7 : 1 }}>
                <Check size={15} /> {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
