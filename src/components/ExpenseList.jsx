import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { deleteExpense } from '../features/expenses/expensesSlice'
import ExpenseModal from './ExpenseModal'
import AnimatedCounter from './AnimatedCounter'
import { gsap } from 'gsap'

const CATEGORY_STYLES = {
  Food:          { bg: 'rgba(34,197,94,0.15)',  text: '#4ade80',  icon: '🍔', glow: '#4ade80' },
  Transport:     { bg: 'rgba(234,179,8,0.15)',   text: '#facc15',  icon: '🚗', glow: '#facc15' },
  Shopping:      { bg: 'rgba(236,72,153,0.15)',  text: '#f472b6',  icon: '🛍️', glow: '#f472b6' },
  Health:        { bg: 'rgba(239,68,68,0.15)',   text: '#f87171',  icon: '💊', glow: '#f87171' },
  Entertainment: { bg: 'rgba(168,85,247,0.15)',  text: '#c084fc',  icon: '🎮', glow: '#c084fc' },
  Other:         { bg: 'rgba(156,163,175,0.15)', text: '#9ca3af',  icon: '📦', glow: '#9ca3af' },
}

function ExpenseItem({ expense, onEdit, onDelete, index }) {
  const itemRef = useRef()
  const style = CATEGORY_STYLES[expense.category] || CATEGORY_STYLES.Other

  // 3D tilt on mouse move
  const handleMouseMove = (e) => {
    const el = itemRef.current
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(el, {
      rotateY: x * 12,
      rotateX: -y * 8,
      scale: 1.02,
      duration: 0.3,
      ease: 'power2.out',
      transformPerspective: 800,
    })
  }

  const handleMouseLeave = () => {
    gsap.to(itemRef.current, {
      rotateY: 0, rotateX: 0, scale: 1,
      duration: 0.6, ease: 'elastic.out(1, 0.4)',
      transformPerspective: 800,
    })
  }

  const handleDelete = () => {
    gsap.timeline()
      .to(itemRef.current, { rotateY: 90, opacity: 0, scale: 0.8, duration: 0.3, ease: 'power2.in' })
      .to(itemRef.current, { height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0, duration: 0.25, ease: 'power2.in', onComplete: () => onDelete(expense.id) })
  }

  return (
    <li ref={itemRef}
      className="flex items-center justify-between px-4 py-3 rounded-xl group relative"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* animated left border glow */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: style.glow, boxShadow: `0 0 8px ${style.glow}` }} />

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-transform group-hover:scale-110 duration-300"
          style={{ background: style.bg, boxShadow: `0 0 0 0 ${style.glow}` }}>
          {style.icon}
        </div>
        <div>
          <p className="text-white font-medium text-sm">{expense.title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: style.bg, color: style.text }}>
              {expense.category}
            </span>
            <span className="text-gray-500 text-xs">{expense.date}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-white font-bold tabular-nums">${parseFloat(expense.amount).toFixed(2)}</span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-3 group-hover:translate-x-0">
          <button onClick={() => onEdit(expense)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs"
            style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa' }}
            onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.25, rotate: 15, duration: 0.2 })}
            onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, rotate: 0, duration: 0.3, ease: 'elastic.out(1,0.4)' })}
          >✏️</button>
          <button onClick={handleDelete}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs"
            style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171' }}
            onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.25, rotate: -15, duration: 0.2 })}
            onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, rotate: 0, duration: 0.3, ease: 'elastic.out(1,0.4)' })}
          >🗑️</button>
        </div>
      </div>
    </li>
  )
}

export default function ExpenseList() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector(state => state.expenses)
  const [editExpense, setEditExpense] = useState(null)
  const listRef = useRef()
  const prevCount = useRef(0)
  const total = items.reduce((sum, e) => sum + parseFloat(e.amount), 0)

  useEffect(() => {
    if (!loading && listRef.current) {
      const els = listRef.current.querySelectorAll('li')
      gsap.fromTo(els,
        { opacity: 0, y: 30, rotateX: -20 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out', transformPerspective: 600 }
      )
    }
  }, [loading])

  useEffect(() => {
    if (items.length > prevCount.current && listRef.current) {
      const first = listRef.current.querySelector('li')
      if (first) gsap.fromTo(first,
        { opacity: 0, y: -30, scale: 0.85, rotateX: -30 },
        { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.6, ease: 'back.out(1.7)', transformPerspective: 600 }
      )
    }
    prevCount.current = items.length
  }, [items.length])

  if (loading) return (
    <div className="rounded-2xl p-10 flex flex-col items-center gap-4"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
        <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin" />
        <div className="absolute inset-2 rounded-full border-t-2 border-blue-400 animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.7s' }} />
      </div>
      <p className="text-gray-500 text-sm">Loading expenses...</p>
    </div>
  )

  return (
    <div className="rounded-2xl p-6"
      style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-white font-semibold text-lg">
          All Expenses
          <span className="ml-2 text-xs px-2 py-0.5 rounded-full text-gray-400"
            style={{ background: 'rgba(255,255,255,0.08)' }}>{items.length}</span>
        </h2>
        <div className="px-4 py-2 rounded-xl"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(37,99,235,0.3))', border: '1px solid rgba(124,58,237,0.4)' }}>
          <span className="text-gray-400 text-xs">Total </span>
          <span className="text-white font-bold"><AnimatedCounter value={total} /></span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-14">
          <div className="text-5xl mb-3 animate-bounce">💸</div>
          <p className="text-gray-500">No expenses yet. Add one above.</p>
        </div>
      ) : (
        <ul ref={listRef} className="space-y-3" style={{ perspective: '800px' }}>
          {items.map((expense, i) => (
            <ExpenseItem key={expense.id} expense={expense} index={i}
              onEdit={setEditExpense}
              onDelete={(id) => dispatch(deleteExpense(id))}
            />
          ))}
        </ul>
      )}

      {editExpense && <ExpenseModal expense={editExpense} onClose={() => setEditExpense(null)} />}
    </div>
  )
}
