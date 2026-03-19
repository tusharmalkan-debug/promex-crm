import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { AGENTS } from '../../lib/constants'

export default function AdminClosed() {
  const [leads, setLeads]   = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)

  const fetch = async () => {
    setLoading(true)
    const { data } = await supabase.from('closed_leads').select('*').order('created_at',{ascending:false})
    setLeads(data||[]); setLoading(false)
  }
  useEffect(() => { fetch() }, [])

  const saveEdit = async () => {
    await supabase.from('closed_leads').update({
      enrolled_amount: Number(editing.enrolled_amount)||0,
      pending_amount:  Number(editing.pending_amount)||0,
      notes: editing.notes||''
    }).eq('id', editing.id)
    setEditing(null); fetch()
  }

  const total = leads.reduce((s,l)=>s+Number(l.enrolled_amount||0),0)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Closed Leads</div>
          <div className="page-sub">{leads.length} closed · Total Enrolled: ${total.toLocaleString()}</div>
        </div>
      </div>
      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          {loading ? <div className="empty">Loading...</div> : leads.length===0 ? (
            <div className="empty"><div className="empty-icon">✅</div>No closed leads yet</div>
          ) : (
            <table>
              <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Agent</th><th>Enrolled ($)</th><th>Pending ($)</th><th>Notes</th><th>Action</th></tr></thead>
              <tbody>
                {leads.map(l=>{
                  const isE = editing?.id===l.id
                  const color = AGENTS.find(a=>a.name===l.agent_name)?.color||'#6B9FD4'
                  return (
                    <tr key={l.id}>
                      <td style={{color:'var(--muted)',fontSize:12}}>{l.date}</td>
                      <td style={{fontWeight:600}}>{l.name}</td>
                      <td>{l.phone}</td>
                      <td><span style={{padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:color+'30',color}}>{l.agent_name}</span></td>
                      <td>{isE?<input className="form-input" style={{width:90}} type="number" value={editing.enrolled_amount} onChange={e=>setEditing({...editing,enrolled_amount:e.target.value})} />:<span style={{color:'var(--success)',fontWeight:600}}>${Number(l.enrolled_amount||0).toLocaleString()}</span>}</td>
                      <td>{isE?<input className="form-input" style={{width:90}} type="number" value={editing.pending_amount} onChange={e=>setEditing({...editing,pending_amount:e.target.value})} />:<span style={{color:'var(--warning)',fontWeight:600}}>${Number(l.pending_amount||0).toLocaleString()}</span>}</td>
                      <td>{isE?<input className="form-input" style={{width:130}} value={editing.notes} onChange={e=>setEditing({...editing,notes:e.target.value})} />:<span style={{color:'var(--muted)'}}>{l.notes||'—'}</span>}</td>
                      <td>
                        {isE
                          ? <div style={{display:'flex',gap:6}}><button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button><button className="btn btn-ghost btn-sm" onClick={()=>setEditing(null)}>✕</button></div>
                          : <button className="btn btn-ghost btn-sm" onClick={()=>setEditing({id:l.id,enrolled_amount:l.enrolled_amount||0,pending_amount:l.pending_amount||0,notes:l.notes||''})}>Edit</button>}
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
