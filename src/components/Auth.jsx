import { useState, useRef, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { gsap } from 'gsap'

const TYPEWRITER_TEXT = 'Track your expenses.'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [typed, setTyped] = useState('')
  const emailRef = useRef()
  const passwordRef = useRef()
  const cardRef = useRef()

  // typewriter effect
  useEffect(() => {
    let i = 0
    setTyped('')
    const interval = setInterval(() => {
      setTyped(TYPEWRITER_TEXT.slice(0, i + 1))
      i++
      if (i >= TYPEWRITER_TEXT.length) clearInterval(interval)
    }, 60)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    gsap.fromTo(cardRef.current,
      { opacity: 0, y: 60, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
    )
  }, [])

  const handleToggle = () => {
    gsap.to(cardRef.current, {
      opacity: 0, y: -20, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        setIsLogin(!isLogin)
        setError('')
        gsap.fromTo(cardRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
        )
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const email = emailRef.current.value
    const password = passwordRef.current.value

    const { error } = isLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })

    if (error) {
      setError(error.message)
      gsap.fromTo(cardRef.current,
        { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
      )
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>

      {/* grid lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(124,58,237,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.4) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

      {/* Glowing orbs */}
      <div className="absolute w-80 h-80 rounded-full opacity-25 blur-3xl animate-pulse"
        style={{ background: '#7c3aed', top: '5%', left: '10%', animationDuration: '4s' }} />
      <div className="absolute w-96 h-96 rounded-full opacity-15 blur-3xl animate-pulse"
        style={{ background: '#2563eb', bottom: '5%', right: '5%', animationDuration: '6s', animationDelay: '2s' }} />
      <div className="absolute w-48 h-48 rounded-full opacity-20 blur-2xl animate-pulse"
        style={{ background: '#f472b6', top: '50%', right: '20%', animationDuration: '5s', animationDelay: '1s' }} />

      <div ref={cardRef}
        className="relative z-10 w-full max-w-md mx-4 rounded-2xl p-8"
        style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 float"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
            <span className="text-2xl">💸</span>
          </div>
          <h1 className="text-3xl font-bold shimmer-text mb-1">Expense Tracker</h1>
          <p className="text-purple-400 text-sm font-mono min-h-[20px]">
            {typed}<span className="animate-pulse">|</span>
          </p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-300"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Email</label>
            <input ref={emailRef} type="email" placeholder="you@example.com" required
              className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
              onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
              onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Password</label>
            <input ref={passwordRef} type="password" placeholder="••••••••" required
              className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
              onFocus={e => e.target.style.border = '1px solid rgba(124,58,237,0.7)'}
              onBlur={e => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
            />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-white transition-all mt-2 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
            onMouseEnter={e => gsap.to(e.target, { scale: 1.02, duration: 0.2 })}
            onMouseLeave={e => gsap.to(e.target, { scale: 1, duration: 0.2 })}
          >
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-gray-500">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={handleToggle} className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  )
}
