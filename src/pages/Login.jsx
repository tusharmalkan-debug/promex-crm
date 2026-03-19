import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { C, btn, input } from '../lib/styles.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError(err.message); setLoading(false) }
  }

  const handleGoogle = async () => {
    setLoading(true); setError('')
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (err) { setError(err.message); setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
      <div style={{ width:'100%',maxWidth:420,animation:'fadeIn 0.4s ease' }}>
        {/* Logo area */}
        <div style={{ textAlign:'center',marginBottom:36 }}>
          <div style={{ display:'inline-flex',alignItems:'center',gap:10,marginBottom:12 }}>
            <div style={{ width:42,height:42,background:`linear-gradient(135deg,${C.orange},${C.accent})`,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center' }}>
              <span style={{ fontSize:20 }}>⚡</span>
            </div>
            <span style={{ fontSize:22,fontWeight:700,color:C.text,letterSpacing:-0.5 }}>Promex CRM</span>
          </div>
          <p style={{ color:C.muted,fontSize:13 }}>Sign in to your account</p>
        </div>

        {/* Card */}
        <div style={{ background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:32 }}>
          {error && (
            <div style={{ background:'#ef444422',border:'1px solid #ef444444',borderRadius:8,padding:'10px 14px',marginBottom:20,color:'#ef4444',fontSize:13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:'block',fontSize:12,fontWeight:600,color:C.muted,marginBottom:6,textTransform:'uppercase',letterSpacing:'0.05em' }}>Email</label>
              <input style={{ ...input }} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@promextechnologies.com" required />
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block',fontSize:12,fontWeight:600,color:C.muted,marginBottom:6,textTransform:'uppercase',letterSpacing:'0.05em' }}>Password</label>
              <input style={{ ...input }} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required />
            </div>
            <button type="submit" style={{ ...btn.primary,width:'100%',padding:'11px 20px',fontSize:14 }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div style={{ display:'flex',alignItems:'center',gap:12,margin:'20px 0' }}>
            <div style={{ flex:1,height:1,background:C.border }} />
            <span style={{ color:C.muted,fontSize:12 }}>or</span>
            <div style={{ flex:1,height:1,background:C.border }} />
          </div>

          <button onClick={handleGoogle} style={{ ...btn.ghost,width:'100%',padding:'11px 20px',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:10 }} disabled={loading}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            Continue with Google
          </button>
        </div>

        <p style={{ textAlign:'center',color:C.muted,fontSize:12,marginTop:20 }}>
          Promex Technologies · Internal CRM System
        </p>
      </div>
    </div>
  )
}
