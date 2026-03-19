import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { LEAD_STATUSES } from '../../lib/constants'

const SC={'Ringing':'#4f6ef7','Followups':'#22c55e','Not Interested':'#ef4444','Not Eligible':'#f59e0b','Others':'#6b7280'}

export default function AgentLeads(){
  const {profile}=useAuth()
  const [leads,setLeads]=useState([])
  const [loading,setLoading]=useState(true)
  const [filter,setFilter]=useState('')

  const fetch=async()=>{
    setLoading(true)
    const{data}=await supabase.from('leads').select('*')
      .eq('assigned_to_name',profile?.name).order('created_at',{ascending:false})
    setLeads(data||[]); setLoading(false)
  }
  useEffect(()=>{if(profile)fetch()},[profile])

  const updateStatus=async(id,status)=>{
    await supabase.from('leads').update({lead_status:status}).eq('id',id)
    setLeads(leads.map(l=>l.id===id?{...l,lead_status:status}:l))
    if(status==='Followups'){
      const lead=leads.find(l=>l.id===id); if(!lead) return
      const{data:ex}=await supabase.from('followups').select('id').eq('lead_id',id).limit(1)
      if(!ex||ex.length===0){
        await supabase.from('followups').insert({
          lead_id:id, date:new Date().toISOString().split('T')[0],
          name:lead.name, phone:lead.phone, email:lead.email||'',
          linkedin:lead.linkedin||'', assigned_by:lead.lead_generator||'',
          agent_id:profile.id, agent_name:profile.name,
          lead_status:'Hot', email_sent:false
        })
      }
    }
  }

  const filtered=leads.filter(l=>!filter||l.name.toLowerCase().includes(filter.toLowerCase())||l.phone.includes(filter))
  const counts=LEAD_STATUSES.reduce((acc,s)=>({...acc,[s]:leads.filter(l=>l.lead_status===s).length}),{})

  return(
    <div>
      <div className="page-header">
        <div><div className="page-title">My Leads</div><div className="page-sub">{leads.length} leads assigned to you</div></div>
      </div>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>
        {LEAD_STATUSES.map(s=>(
          <div key={s} style={{padding:'6px 14px',borderRadius:20,background:SC[s]+'20',color:SC[s],fontSize:12,fontWeight:600}}>
            {s}: {counts[s]||0}
          </div>
        ))}
      </div>
      <div style={{marginBottom:16}}>
        <input className="form-input" style={{maxWidth:280}} placeholder="Search name or phone..."
          value={filter} onChange={e=>setFilter(e.target.value)} />
      </div>
      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          {loading?<div className="empty">Loading...</div>:filtered.length===0?(
            <div className="empty"><div className="empty-icon">📋</div>No leads found</div>
          ):(
            <table>
              <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Email</th><th>Source</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map(l=>(
                  <tr key={l.id}>
                    <td style={{color:'var(--muted)',fontSize:12}}>{l.date}</td>
                    <td style={{fontWeight:600}}>{l.name}</td>
                    <td>{l.phone}</td>
                    <td style={{color:'var(--muted)',fontSize:12}}>{l.email||'—'}</td>
                    <td><span className="tag">{l.lead_generator}</span></td>
                    <td>
                      <select value={l.lead_status||'Ringing'} onChange={e=>updateStatus(l.id,e.target.value)}
                        style={{background:`${SC[l.lead_status]||'#6b7280'}20`,border:`1px solid ${SC[l.lead_status]||'#6b7280'}`,color:SC[l.lead_status]||'var(--muted)',fontWeight:600,fontSize:12,padding:'4px 10px',borderRadius:20,cursor:'pointer',outline:'none'}}>
                        {LEAD_STATUSES.map(s=><option key={s} style={{background:'var(--surface2)',color:'var(--text)'}}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
