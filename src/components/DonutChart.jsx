import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { gsap } from 'gsap'

const COLORS = {
  Food: '#4ade80', Transport: '#facc15', Shopping: '#f472b6',
  Health: '#f87171', Entertainment: '#c084fc', Other: '#9ca3af',
}

export default function DonutChart() {
  const { items } = useSelector(s => s.expenses)
  const canvasRef = useRef()
  const tooltipRef = useRef()
  const animRef = useRef({ progress: 0 })

  const totals = items.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount)
    return acc
  }, {})

  const entries = Object.entries(totals)
  const grand = entries.reduce((s, [, v]) => s + v, 0)

  const draw = (progress) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const cx = canvas.width / 2
    const cy = canvas.height / 2
    const r = 80
    const inner = 52
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (entries.length === 0) {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx, cy, inner, 0, Math.PI * 2)
      ctx.fillStyle = '#1a1a2e'
      ctx.fill()
      ctx.fillStyle = '#6b7280'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('No data', cx, cy)
      return
    }

    let start = -Math.PI / 2
    entries.forEach(([cat, val]) => {
      const slice = (val / grand) * Math.PI * 2 * progress
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, start + slice)
      ctx.closePath()
      ctx.shadowColor = COLORS[cat] || '#9ca3af'
      ctx.shadowBlur = 14
      ctx.fillStyle = COLORS[cat] || '#9ca3af'
      ctx.fill()
      ctx.shadowBlur = 0
      start += slice
    })

    // donut hole
    ctx.beginPath()
    ctx.arc(cx, cy, inner, 0, Math.PI * 2)
    ctx.fillStyle = '#1a1a2e'
    ctx.fill()

    // center text
    ctx.fillStyle = 'white'
    ctx.font = 'bold 15px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('$' + grand.toFixed(0), cx, cy - 8)
    ctx.fillStyle = '#9ca3af'
    ctx.font = '11px sans-serif'
    ctx.fillText('total', cx, cy + 10)
  }

  useEffect(() => {
    const tween = gsap.fromTo(animRef.current, { progress: 0 }, {
      progress: 1, duration: 1.2, ease: 'power3.out',
      onUpdate: () => draw(animRef.current.progress)
    })
    return () => tween.kill()
  }, [JSON.stringify(totals)])

  const handleMouseMove = (e) => {
    if (!tooltipRef.current || entries.length === 0) return
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left - canvas.width / 2
    const y = e.clientY - rect.top - canvas.height / 2
    const dist = Math.sqrt(x * x + y * y)

    if (dist < 80 && dist > 52) {
      let angle = Math.atan2(y, x) + Math.PI / 2
      if (angle < 0) angle += Math.PI * 2
      let cumulative = 0
      for (const [cat, val] of entries) {
        cumulative += (val / grand) * Math.PI * 2
        if (angle <= cumulative) {
          tooltipRef.current.style.opacity = '1'
          tooltipRef.current.style.left = (e.clientX - rect.left + 12) + 'px'
          tooltipRef.current.style.top = (e.clientY - rect.top - 32) + 'px'
          tooltipRef.current.textContent = cat + ': $' + val.toFixed(2)
          return
        }
      }
    }
    tooltipRef.current.style.opacity = '0'
  }

  return (
    <div className="rounded-2xl p-6 flex flex-col items-center"
      style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <h2 className="text-white font-semibold text-lg mb-4 self-start">Expense Distribution</h2>
      <div className="relative">
        <canvas ref={canvasRef} width={200} height={200}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => { if (tooltipRef.current) tooltipRef.current.style.opacity = '0' }}
          className="cursor-pointer"
        />
        <div ref={tooltipRef}
          className="absolute pointer-events-none text-xs text-white px-2 py-1 rounded-lg"
          style={{ opacity: 0, background: 'rgba(124,58,237,0.9)', whiteSpace: 'nowrap', transition: 'opacity 0.15s' }}
        />
      </div>
      {entries.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {entries.map(([cat, val]) => (
            <div key={cat} className="flex items-center gap-1.5 text-xs text-gray-300">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: COLORS[cat] || '#9ca3af', boxShadow: '0 0 6px ' + (COLORS[cat] || '#9ca3af') }} />
              {cat} <span className="text-gray-500">{((val / grand) * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}
      {items.length === 0 && (
        <p className="text-gray-500 text-sm mt-2">Add expenses to see distribution</p>
      )}
    </div>
  )
}
