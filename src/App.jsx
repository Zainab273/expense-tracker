import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { supabase } from './supabaseClient'
import { fetchExpenses } from './features/expenses/expensesSlice'
import Auth from './components/Auth'
import Navbar from './components/Navbar'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import SpendingChart from './components/SpendingChart'
import DonutChart from './components/DonutChart'
import ParticlesBg from './components/ParticlesBg'

export default function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const dispatch = useDispatch()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user) dispatch(fetchExpenses())
  }, [user, dispatch])

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
        <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin" />
        <div className="absolute inset-2 rounded-full border-t-2 border-blue-400 animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.7s' }} />
      </div>
    </div>
  )

  if (!user) return <Auth />

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', minHeight: '100vh' }}>
      <ParticlesBg />
      <div className="relative z-10">
        <Navbar user={user} />
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* top row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <ExpenseForm userId={user.id} />
            <DonutChart />
          </div>
          {/* bottom */}
          <SpendingChart />
          <div className="mt-6">
            <ExpenseList />
          </div>
        </div>
      </div>
    </div>
  )
}
