import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { AGENTS } from '../../lib/constants'

export default function AdminAgents() {
  const [stats, setStats]   = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      const [{ data: leads }, { data: followups }, { data: closed }] = await Promise.all([
        supabase.from('leads').select('assigned_to_name'),
        supabase.from('followups').select('agent_name, lead_status'),
        supabase.from('closed_leads').select('agent_name, enrolled_amount'),
      ])
      const s = {}
      AGENTS.forEach(a => { s[a.name] = { leads:0, followups:0, hot:0, closed:0, enrolled:0 } });
      (leads||[]).forEach(l => { if (s[l.assigned_to_name]) s[l.assigned_to_name].leads++ });
      (followups||[]).forEach(f => {
        if (s[f.agent_name]) { s[f.agent_name].followups++; if (f.lead_status==='Hot') s[f.agent_name].hot++ }
      });
      (closed||[]).forEach(c => {
        if (s[c.agent_name]) { s[c.agent_name].closed++; s[c.agent_name].enrolled+=Number(c.enrolled_amount||0) }
      })
      setStats(s); setLoading(false)
    }
    fetchStats()
  }, [])

  if (loading) return <div className="empty">Loading...</div>

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Agents</div><div className="page-sub">Performance overview</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
        {AGENTS.map(agent => {
          const s = stats[agent.name]||{}
          return (
            <div key={agent.email} className="card" style={{borderTop:`3px solid ${agent.color}`}}>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
                <div style={{width:44,height:44,borderRadius:'50%',background:agent.color+'30',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,fontWeight:800,color:agent.color}}>
                  {agent.name.split(' ').map(w=>w[0]).join('')}
                </div>
                <div>
                  <div style={{fontWeight:700,fontSize:15}}>{agent.name}</div>
                  <div style={{color:'var(--muted)',fontSize:11}}>{agent.email}</div>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                {[
                  { label:'Leads',     value:s.leads||0,    color:'#4f6ef7' },
                  { label:'Followups', value:s.followups||0,color:'#22c55e' },
                  { label:'Hot Leads', value:s.hot||0,      color:'#ef4444' },
                  { label:'Closed',    value:s.closed||0,   color:'#a855f7' },
                ].map(stat=>(
                  <div key={stat.label} style={{background:'var(--surface2)',padding:'10px 12px',borderRadius:'var(--radius-sm)'}}>
                    <div style={{fontSize:22,fontWeight:800,color:stat.color}}>{stat.value}</div>
                    <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>{stat.label}</div>
                  </div>
                ))}
              </div>
              {s.enrolled > 0 && (
                <div style={{marginTop:10,padding:'8px 12px',background:'rgba(168,85,247,.1)',borderRadius:'var(--radius-sm)',fontSize:12,color:'#a855f7',fontWeight:600}}>
                  💰 Enrolled: ${s.enrolled.toLocaleString()}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
