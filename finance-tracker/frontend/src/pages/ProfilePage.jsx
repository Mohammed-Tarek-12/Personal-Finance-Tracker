import { useState, useEffect } from 'react'
import { API } from '../context/AuthContext'
import { useAuth } from '../context/AuthContext'
import { User, Bell, Globe, DollarSign, Check } from 'lucide-react'

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 14, outline: 'none',
  background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)'
}

const CURRENCIES = ['USD','EUR','GBP','EGP','AED','SAR','JPY','CAD','AUD']
const TIMEZONES  = ['UTC','America/New_York','America/Los_Angeles','Europe/London','Europe/Paris','Asia/Dubai','Africa/Cairo','Asia/Tokyo']

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ phone:'', address:'', currency:'USD', timezone:'UTC', notificationsEnabled: true })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [creating, setCreating] = useState(false)

  const loadProfile = async () => {
    try {
      const { data } = await API.get('/users/profile')
      setProfile(data)
      setForm({
        phone: data.phone || '', address: data.address || '',
        currency: data.currency || 'USD', timezone: data.timezone || 'UTC',
        notificationsEnabled: data.notificationsEnabled ?? true
      })
    } catch (err) {
      if (err.response?.status === 404 || err.response?.status === 500) setCreating(true)
    } finally { setLoading(false) }
  }

  useEffect(() => { loadProfile() }, [])

  const handle = e => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(f => ({ ...f, [e.target.name]: val }))
  }

  const initProfile = async () => {
    setSaving(true)
    try {
      await API.post('/users/profile', {
        firstName: user.firstName, lastName: user.lastName,
        email: user.email, role: user.role, ...form
      })
      setCreating(false)
      loadProfile()
    } finally { setSaving(false) }
  }

  const save = async e => {
    e.preventDefault(); setSaving(true)
    try {
      await API.put('/users/profile', form)
      setSaved(true); setTimeout(() => setSaved(false), 2500)
      loadProfile()
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne' }}>Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage your personal information and preferences</p>
      </div>

      {/* Identity card */}
      <div className="rounded-2xl border p-6 flex items-center gap-5" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold" style={{ background: 'var(--bg-card)', color: 'var(--accent)' }}>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: 'Syne' }}>{user?.firstName} {user?.lastName}</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
          <span className="mt-1 inline-block text-xs px-2.5 py-0.5 rounded-full font-medium" style={{
            background: user?.role === 'ADMIN' ? 'rgba(251,191,36,0.15)' : 'rgba(74,222,128,0.12)',
            color: user?.role === 'ADMIN' ? '#fbbf24' : 'var(--accent)'
          }}>{user?.role}</span>
        </div>
      </div>

      {/* Profile init banner */}
      {creating && (
        <div className="rounded-2xl border p-6" style={{ background: 'rgba(74,222,128,0.05)', borderColor: 'rgba(74,222,128,0.2)' }}>
          <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>Set up your profile to personalise your experience.</p>
          <button onClick={initProfile} disabled={saving}
            className="px-4 py-2 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--accent)', color: '#0a0f0d', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Setting up…' : 'Set up profile'}
          </button>
        </div>
      )}

      {/* Settings form */}
      {!creating && (
        <form onSubmit={save} className="rounded-2xl border p-6 space-y-6" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-lg flex items-center gap-2" style={{ fontFamily: 'Syne' }}>
            <User size={18} style={{ color: 'var(--accent)' }} /> Personal Details
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone</label>
              <input name="phone" value={form.phone} onChange={handle} style={inputStyle} placeholder="+1 555 0100" />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>Address</label>
              <input name="address" value={form.address} onChange={handle} style={inputStyle} placeholder="Your city" />
            </div>
          </div>

          <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-bold text-lg flex items-center gap-2 mb-4" style={{ fontFamily: 'Syne' }}>
              <Globe size={18} style={{ color: 'var(--accent)' }} /> Preferences
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <DollarSign size={13} className="inline mr-1" />Currency
                </label>
                <select name="currency" value={form.currency} onChange={handle} style={inputStyle}>
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>Timezone</label>
                <select name="timezone" value={form.timezone} onChange={handle} style={inputStyle}>
                  {TIMEZONES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-bold text-lg flex items-center gap-2 mb-4" style={{ fontFamily: 'Syne' }}>
              <Bell size={18} style={{ color: 'var(--accent)' }} /> Notifications
            </h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <div onClick={() => setForm(f => ({ ...f, notificationsEnabled: !f.notificationsEnabled }))}
                className="w-10 h-6 rounded-full relative transition-all"
                style={{ background: form.notificationsEnabled ? 'var(--accent)' : 'var(--border)' }}>
                <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
                  style={{ left: form.notificationsEnabled ? '22px' : '2px' }} />
              </div>
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Enable email notifications for budget alerts
              </span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: saved ? 'rgba(74,222,128,0.2)' : 'var(--accent)', color: saved ? 'var(--accent)' : '#0a0f0d', opacity: saving ? 0.7 : 1 }}>
              {saved ? <><Check size={15} /> Saved!</> : saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
