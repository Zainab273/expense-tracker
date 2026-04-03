import { useState, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { updateExpense } from '../features/expenses/expensesSlice'
import { gsap } from 'gsap'

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Other']
const CATEGORY_ICONS = {
  Food: '🍔', Transport: '🚗', Shopping: '🛍️',
  Health: '💊', Entertainment: '🎮', Other: '📦'
}

export default function ExpenseModal({ expense, onClose }) {
  const dispatch = useDispatch()
  const overlayRef = useRef()
  const modalRef = useRef()
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (expense) setForm({ title: expense.title, amount: expense.amount, category: expense.category, date: expense.date })
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 })
    gsap.fromTo(modalRef.current,
      { opacity: 0, y: 50, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }
    )
  }, [expense])

  const handleClose = () => {
    gsap.to(modalRef.current, { opacity: 0, y: 30, scale: 0.95, duration: 0.25, ease: 'power2.in' })
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, onComplete: onClose })
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await dispatch(updateExpense({ id: expense.id, updates: { ...form, amount: parseFloat(form.amount) } }))
    setLoading(false)
    handleClose()
  }

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === overlayRef.current && handleClose()}>
      <div ref={modalRef}
        className="w-full max-w-md rounded-2xl p-6"
        style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px rgba(0,0,0,0.6)' }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white font-semibold text-lg">Edit Expense</h2>
          <button onClick={handleClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors"
            style={{ background: 'rgba(255,255,255,0.07)' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="title" value={form.title} onChange={handleChange} placeholder="Title" required
            className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
            onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
            onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
          />
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input name="amount" type="number" value={form.amount} onChange={handleChange}
                placeholder="0.00" required min="0" step="0.01"
                className="w-full pl-7 pr-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
                onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
              />
            </div>
            <input name="date" type="date" value={form.date} onChange={handleChange} required
              className="flex-1 px-4 py-3 rounded-xl text-gray-300 outline-none"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', colorScheme: 'dark' }}
              onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
              onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map(c => (
              <button key={c} type="button" onClick={() => setForm({ ...form, category: c })}
                className="py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-1 transition-all"
                style={{
                  background: form.category === c ? 'linear-gradient(135deg, #7c3aed, #2563eb)' : 'rgba(255,255,255,0.05)',
                  border: form.category === c ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.08)',
                  color: form.category === c ? 'white' : '#9ca3af',
                  boxShadow: form.category === c ? '0 0 14px rgba(124,58,237,0.4)' : 'none',
                }}
                onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.06, duration: 0.15 })}
                onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, duration: 0.2, ease: 'elastic.out(1,0.4)' })}
              >
                <span>{CATEGORY_ICONS[c]}</span> {c}
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-xl font-semibold text-white disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
              onMouseEnter={e => gsap.to(e.target, { scale: 1.02, duration: 0.2 })}
              onMouseLeave={e => gsap.to(e.target, { scale: 1, duration: 0.2 })}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={handleClose}
              className="flex-1 py-3 rounded-xl font-medium text-gray-400 hover:text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
