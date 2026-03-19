import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { FOLLOWUP_STATUSES } from '../../lib/constants'

const SC={'Hot':'#ef4444','Needs Push':'#f59e0b','Trust Issues':'#a855f7','Closed':'#22c55e','Others':'#6b7280'}

export default function AgentFollowups(){
  const {profile}=useAuth()
  const [followups,setFollowups]=useState([])
  const [loading,setLoading]=useState(true)
  const [filter,setFilter]=useState('')
  const [editComments,setEditComments]=useState({})

  const fetch=async()=>{
    setLoading(true)
    const{data}=await supabase.from('followups').select('*')
      .eq('agent_id',profile?.id).order('created_at',{ascending:false})
    setFollowups(data||[]); setLoading(false)
  }
  useEffect(()=>{if(profile)fetch()},[profile])

  const updateStatus=async(id,status)=>{
    await supabase.from('followups').update({lead_status:status}).eq('id',id)
    setFollowups(followups.map(f=>f.id===id?{...f,lead_status:status}:f))
    if(status==='Closed'){
      const f=followups.find(x=>x.id===id); if(!f) return
      const{data:ex}=await supabase.from('closed_leads').select('id').eq('followup_id',id).limit(1)
      if(!ex||ex.length===0){
        await supabase.from('closed_leads').insert({
          lead_id:f.lead_id, followup_id:id,
          date:new Date().toISOString().split('T')[0],
          name:f.name, phone:f.phone, email:f.email||'',
          assigned_by:f.assigned_by||'', agent_id:profile.id, agent_name:profile.name,
          enrolled_amount:0, pending_amount:0, notes:''
        })
      }
    }
  }

  const saveComment=async(id,comments)=>{
    await supabase.from('followups').update({comments}).eq('id',id)
    setFollowups(followups.map(f=>f.id===id?{...f,comments}:f))
    setEditComments(p=>{const n={...p};delete n[id];return n})
  }

  const filtered=followups.filter(f=>!filter||f.name.toLowerCase().includes(filter.toLowerCase())||f.phone.includes(filter))
  const counts=FOLLOWUP_STATUSES.reduce((acc,s)=>({...acc,[s]:followups.filter(f=>f.lead_status===s).length}),{})

  return(
    <div>
      <div className="page-header">
        <div><div className="page-title">My Followups</div><div className="page-sub">{followups.length} followup leads</div></div>
      </div>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>
        {FOLLOWUP_STATUSES.map(s=>(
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
            <div className="empty"><div className="empty-icon">🔄</div>No followups yet</div>
          ):(
            <table>
              <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Email</th><th>Status</th><th>Email Sent</th><th>Comments</th></tr></thead>
              <tbody>
                {filtered.map(f=>{
                  const isEC=editComments[f.id]!==undefined
                  return(
                    <tr key={f.id}>
                      <td style={{color:'var(--muted)',fontSize:12}}>{f.date}</td>
                      <td style={{fontWeight:600}}>{f.name}</td>
                      <td>{f.phone}</td>
                      <td style={{color:'var(--muted)',fontSize:12}}>{f.email||'—'}</td>
                      <td>
                        <select value={f.lead_status||'Hot'} onChange={e=>updateStatus(f.id,e.target.value)}
                          style={{background:`${SC[f.lead_status]||'#6b7280'}20`,border:`1px solid ${SC[f.lead_status]||'#6b7280'}`,color:SC[f.lead_status]||'var(--muted)',fontWeight:600,fontSize:12,padding:'4px 10px',borderRadius:20,cursor:'pointer',outline:'none'}}>
                          {FOLLOWUP_STATUSES.map(s=><option key={s} style={{background:'var(--surface2)',color:'var(--text)'}}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <span style={{padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:f.email_sent?'rgba(34,197,94,.15)':'rgba(107,114,128,.15)',color:f.email_sent?'#22c55e':'var(--muted)'}}>
                          {f.email_sent?'✓ Sent':'Pending'}
                        </span>
                      </td>
                      <td>
                        {isEC?(
                          <div style={{display:'flex',gap:6}}>
                            <input className="form-input" style={{width:150,padding:'4px 8px',fontSize:12}}
                              value={editComments[f.id]} onChange={e=>setEditComments({...editComments,[f.id]:e.target.value})} />
                            <button className="btn btn-primary btn-sm" onClick={()=>saveComment(f.id,editComments[f.id])}>✓</button>
                            <button className="btn btn-ghost btn-sm" onClick={()=>setEditComments(p=>{const n={...p};delete n[f.id];return n})}>✕</button>
                          </div>
                        ):(
                          <span onClick={()=>setEditComments({...editComments,[f.id]:f.comments||''})}
                            style={{color:f.comments?'var(--text)':'var(--muted)',cursor:'pointer',fontSize:12}} title="Click to edit">
                            {f.comments||'Add comment...'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
