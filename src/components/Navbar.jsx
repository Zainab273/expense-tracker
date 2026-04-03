import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { supabase } from '../supabaseClient'

export default function Navbar({ user }) {
  const navRef = useRef()

  useEffect(() => {
    gsap.fromTo(navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <nav ref={navRef}
      className="px-6 py-4 flex justify-between items-center"
      style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
          <span className="text-lg">💸</span>
        </div>
        <span className="font-bold text-lg shimmer-text">Expense Tracker</span>
        <span className="flex items-center gap-1 text-xs text-green-400 ml-1">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
          live
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-400 text-sm hidden sm:block">{user?.email}</span>
        <button onClick={handleLogout}
          className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-all"
          style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}
          onMouseEnter={e => gsap.to(e.target, { scale: 1.05, duration: 0.2 })}
          onMouseLeave={e => gsap.to(e.target, { scale: 1, duration: 0.2 })}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
