import { useState, useRef, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { addExpense } from '../features/expenses/expensesSlice'
import { gsap } from 'gsap'
import confetti from 'canvas-confetti'

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Other']
const CATEGORY_ICONS = {
  Food: '🍔', Transport: '🚗', Shopping: '🛍️',
  Health: '💊', Entertainment: '🎮', Other: '📦'
}

function fireConfetti() {
  const colors = ['#7c3aed', '#2563eb', '#a78bfa', '#60a5fa', '#f472b6']
  confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 }, colors, scalar: 0.9 })
}

export default function ExpenseForm({ userId }) {
  const dispatch = useDispatch()
  const formRef = useRef()
  const btnRef = useRef()
  const titleRef = useRef()
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    gsap.fromTo(formRef.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.2 }
    )
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    await dispatch(addExpense({
      title: titleRef.current.value,
      amount: parseFloat(amount),
      category,
      date,
      user_id: userId,
    }))

    // success state + confetti
    setSuccess(true)
    fireConfetti()
    gsap.timeline()
      .to(btnRef.current, { scale: 0.95, duration: 0.1 })
      .to(btnRef.current, { scale: 1.05, duration: 0.2, ease: 'back.out(2)' })
      .to(btnRef.current, { scale: 1, duration: 0.2 })

    titleRef.current.value = ''
    setAmount('')
    setCategory('Food')
    setDate(new Date().toISOString().split('T')[0])
    setLoading(false)
    setTimeout(() => setSuccess(false), 2000)
  }

  // ripple on button click
  const handleRipple = (e) => {
    const btn = btnRef.current
    const rect = btn.getBoundingClientRect()
    const ripple = document.createElement('span')
    const size = Math.max(rect.width, rect.height)
    ripple.style.cssText = `
      position:absolute; border-radius:50%; pointer-events:none;
      width:${size}px; height:${size}px;
      left:${e.clientX - rect.left - size / 2}px;
      top:${e.clientY - rect.top - size / 2}px;
      background: rgba(255,255,255,0.25);
      transform: scale(0);
    `
    btn.style.position = 'relative'
    btn.style.overflow = 'hidden'
    btn.appendChild(ripple)
    gsap.to(ripple, {
      scale: 2.5, opacity: 0, duration: 0.6, ease: 'power2.out',
      onComplete: () => ripple.remove()
    })
  }

  return (
    <div ref={formRef}
      className="rounded-2xl p-6"
      style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <h2 className="text-white font-semibold text-lg mb-5 flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>+</span>
        Add Expense
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input ref={titleRef} type="text" placeholder="Expense title..." required
          className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all"
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
          onFocus={e => { e.target.style.border = '1px solid rgba(124,58,237,0.7)'; gsap.to(e.target, { scale: 1.01, duration: 0.2 }) }}
          onBlur={e => { e.target.style.border = '1px solid rgba(255,255,255,0.1)'; gsap.to(e.target, { scale: 1, duration: 0.2 }) }}
        />

        <div className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input type="number" placeholder="0.00" value={amount}
              onChange={e => setAmount(e.target.value)} required min="0" step="0.01"
              className="w-full pl-7 pr-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
              onFocus={e => { e.target.style.border = '1px solid rgba(124,58,237,0.7)'; gsap.to(e.target, { scale: 1.01, duration: 0.2 }) }}
              onBlur={e => { e.target.style.border = '1px solid rgba(255,255,255,0.1)'; gsap.to(e.target, { scale: 1, duration: 0.2 }) }}
            />
          </div>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required
            className="flex-1 px-4 py-3 rounded-xl text-gray-300 outline-none"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', colorScheme: 'dark' }}
            onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
            onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
          />
        </div>

        {/* Category pills */}
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(c => (
            <button key={c} type="button"
              onClick={() => {
                setCategory(c)
              }}
              className="py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-1 transition-all"
              style={{
                background: category === c ? 'linear-gradient(135deg, #7c3aed, #2563eb)' : 'rgba(255,255,255,0.05)',
                border: category === c ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.08)',
                color: category === c ? 'white' : '#9ca3af',
                boxShadow: category === c ? '0 0 16px rgba(124,58,237,0.4)' : 'none',
                transform: 'scale(1)',
              }}
              onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.06, duration: 0.15 })}
              onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, duration: 0.2, ease: 'elastic.out(1,0.4)' })}
            >
              {CATEGORY_ICONS[c]} {c}
            </button>
          ))}
        </div>

        <button ref={btnRef} type="submit" disabled={loading}
          onClick={handleRipple}
          className="w-full py-3 rounded-xl font-semibold text-white disabled:opacity-50 transition-all"
          style={{
            background: success
              ? 'linear-gradient(135deg, #16a34a, #15803d)'
              : 'linear-gradient(135deg, #7c3aed, #2563eb)',
            boxShadow: success ? '0 0 20px rgba(22,163,74,0.5)' : '0 0 20px rgba(124,58,237,0.3)'
          }}>
          {loading ? 'Adding...' : success ? '✓ Added!' : 'Add Expense'}
        </button>
      </form>
    </div>
  )
}
