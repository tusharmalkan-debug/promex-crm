import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const adminNav = [
    { to:'/dashboard', icon:'📊', label:'Dashboard' },
    { to:'/leads',     icon:'👥', label:'All Leads' },
    { to:'/agents',    icon:'🧑‍💼', label:'Agents' },
    { to:'/closed',    icon:'✅', label:'Closed Leads' },
  ]
  const agentNav = [
    { to:'/my-leads',     icon:'📋', label:'My Leads' },
    { to:'/my-followups', icon:'🔄', label:'My Followups' },
    { to:'/daily-report', icon:'📈', label:'Daily Report' },
  ]
  const nav = isAdmin ? adminNav : agentNav
  const initials = (profile?.name||'?').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
  const handleSignOut = async () => { await signOut(); navigate('/') }

  return (
    <div style={{display:'flex',height:'100vh',width:'100%',overflow:'hidden'}}>
      <div style={{width:220,minWidth:220,background:'var(--surface)',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column'}}>
        <div style={{padding:'20px 20px 16px',borderBottom:'1px solid var(--border)'}}>
          <div style={{fontWeight:800,fontSize:16,color:'var(--text)'}}>Promex CRM</div>
          <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>{isAdmin?'Admin Panel':'Agent Panel'}</div>
        </div>
        <nav style={{flex:1,padding:'12px 10px',display:'flex',flexDirection:'column',gap:2}}>
          {nav.map(item=>(
            <NavLink key={item.to} to={item.to} style={({isActive})=>({
              display:'flex',alignItems:'center',gap:10,padding:'9px 12px',
              borderRadius:'var(--radius-sm)',fontSize:13,fontWeight:500,
              textDecoration:'none',transition:'all .15s',
              background:isActive?'var(--accent)':'transparent',
              color:isActive?'#fff':'var(--muted)'
            })}>
              <span>{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{padding:'14px 16px',borderTop:'1px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
            <div style={{width:32,height:32,borderRadius:'50%',background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#fff',flexShrink:0}}>
              {initials}
            </div>
            <div>
              <div style={{fontSize:12,fontWeight:600,color:'var(--text)',lineHeight:1.3}}>{profile?.name||'User'}</div>
              <div style={{fontSize:11,color:'var(--muted)'}}>{profile?.role}</div>
            </div>
          </div>
          <button onClick={handleSignOut} className="btn btn-ghost btn-sm" style={{width:'100%',justifyContent:'center'}}>Sign Out</button>
        </div>
      </div>
      <main style={{flex:1,overflow:'auto'}}>
        <div style={{padding:'28px 32px'}}><Outlet /></div>
      </main>
    </div>
  )
}
