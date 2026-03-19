import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (userId, email) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (data) { setProfile(data); return }
    const role = (email||'').toLowerCase() === 'tushar.malkan@promextechnologies.com' ? 'admin' : 'agent'
    const name = (email||'').split('@')[0]
    const { data: created } = await supabase.from('profiles')
      .insert({ id: userId, name, email: email||'', role }).select().single()
    setProfile(created)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user || null
      setUser(u)
      if (u) fetchProfile(u.id, u.email).finally(() => setLoading(false))
      else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user || null
      setUser(u)
      if (u) fetchProfile(u.id, u.email)
      else setProfile(null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })
  const signInWithGoogle = () => supabase.auth.signInWithOAuth({
    provider: 'google', options: { redirectTo: window.location.origin }
  })
  const signOut = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      isAdmin: profile?.role === 'admin',
      isAgent: profile?.role === 'agent',
      signIn, signInWithGoogle, signOut
    }}>
      {children}
    </AuthContext.Provider>
  )
}
