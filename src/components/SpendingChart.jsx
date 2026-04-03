import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { gsap } from 'gsap'

const CATEGORY_COLORS = {
  Food: '#4ade80', Transport: '#facc15', Shopping: '#f472b6',
  Health: '#f87171', Entertainment: '#c084fc', Other: '#9ca3af',
}

export default function SpendingChart() {
  const { items } = useSelector(s => s.expenses)
  const containerRef = useRef()

  const totals = items.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount)
    return acc
  }, {})

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1])
  const max = entries[0]?.[1] || 1
  const grandTotal = items.reduce((s, e) => s + parseFloat(e.amount), 0)

  useEffect(() => {
    if (!containerRef.current || entries.length === 0) return
    const bars = containerRef.current.querySelectorAll('.bar-fill')
    bars.forEach((bar, i) => {
      const pct = (entries[i][1] / max) * 100
      gsap.fromTo(bar,
        { width: '0%' },
        { width: pct + '%', duration: 0.8, ease: 'power3.out', delay: i * 0.1 }
      )
    })
  }, [JSON.stringify(totals)])

  if (items.length === 0) return null

  return (
    <div className="rounded-2xl p-6"
      style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <h2 className="text-white font-semibold text-lg mb-5">Spending Breakdown</h2>
      <div ref={containerRef} className="space-y-4">
        {entries.map(([cat, amt]) => {
          const pct = ((amt / grandTotal) * 100).toFixed(1)
          const color = CATEGORY_COLORS[cat] || '#9ca3af'
          return (
            <div key={cat}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-300 text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full inline-block flex-shrink-0" style={{ background: color }} />
                  {cat}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 text-xs">{pct}%</span>
                  <span className="text-white text-sm font-semibold">${amt.toFixed(2)}</span>
                </div>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                <div className="bar-fill h-full rounded-full"
                  style={{ background: color, boxShadow: '0 0 8px ' + color + '80', width: '0%' }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
