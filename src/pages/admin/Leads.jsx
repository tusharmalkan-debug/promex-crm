import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { AGENTS, LEAD_STATUSES, LEAD_GENERATORS } from '../../lib/constants'

const SC = {'Ringing':'#4f6ef7','Followups':'#22c55e','Not Interested':'#ef4444','Not Eligible':'#f59e0b','Others':'#6b7280'}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
          <div style={{fontSize:16,fontWeight:700}}>{title}</div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function AdminLeads() {
  const { profile } = useAuth()
  const [leads, setLeads]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter]     = useState({ agent:'', status:'', search:'' })
  const [form, setForm]         = useState({
    date: new Date().toISOString().split('T')[0],
    name:'', phone:'', email:'', linkedin:'', lead_source:'',
    lead_generator:'Raj Patel', assigned_to_email:''
  })
  const [saving, setSaving] = useState(false)

  const fetchLeads = async () => {
    setLoading(true)
    const { data } = await supabase.from('leads').select('*').order('created_at',{ascending:false})
    setLeads(data||[]); setLoading(false)
  }
  useEffect(() => { fetchLeads() }, [])

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true)
    const agent = AGENTS.find(a=>a.email.toLowerCase()===form.assigned_to_email.toLowerCase())
    await supabase.from('leads').insert({
      date: form.date, name: form.name, phone: form.phone,
      email: form.email, linkedin: form.linkedin,
      lead_source: form.lead_source, lead_generator: form.lead_generator,
      assigned_to_name: agent?.name||'', lead_status:'Ringing', created_by: profile.id,
    })
    setShowModal(false)
    setForm({date:new Date().toISOString().split('T')[0],name:'',phone:'',email:'',linkedin:'',lead_source:'',lead_generator:'Raj Patel',assigned_to_email:''})
    fetchLeads(); setSaving(false)
  }

  const updateStatus = async (id, status) => {
    await supabase.from('leads').update({ lead_status: status }).eq('id', id)
    setLeads(leads.map(l=>l.id===id?{...l,lead_status:status}:l))
  }

  const filtered = leads.filter(l=>{
    if (filter.agent  && l.assigned_to_name!==filter.agent) return false
    if (filter.status && l.lead_status!==filter.status) return false
    if (filter.search && !l.name.toLowerCase().includes(filter.search.toLowerCase()) && !l.phone.includes(filter.search)) return false
    return true
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">All Leads</div>
          <div className="page-sub">{filtered.length} of {leads.length} leads</div>
        </div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Add Lead</button>
      </div>

      <div style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap'}}>
        <input className="form-input" style={{maxWidth:220}} placeholder="Search name or phone..."
          value={filter.search} onChange={e=>setFilter({...filter,search:e.target.value})} />
        <select className="form-input" style={{maxWidth:180}} value={filter.agent}
          onChange={e=>setFilter({...filter,agent:e.target.value})}>
          <option value="">All Agents</option>
          {AGENTS.map(a=><option key={a.email} value={a.name}>{a.name}</option>)}
        </select>
        <select className="form-input" style={{maxWidth:160}} value={filter.status}
          onChange={e=>setFilter({...filter,status:e.target.value})}>
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map(s=><option key={s}>{s}</option>)}
        </select>
        {(filter.search||filter.agent||filter.status) &&
          <button className="btn btn-ghost btn-sm" onClick={()=>setFilter({agent:'',status:'',search:''})}>Clear Filters</button>}
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          {loading ? <div className="empty">Loading...</div> : filtered.length===0 ? (
            <div className="empty"><div className="empty-icon">📋</div>No leads found</div>
          ) : (
            <table>
              <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Email</th><th>Source</th><th>Assigned To</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map(l=>{
                  const agColor = AGENTS.find(a=>a.name===l.assigned_to_name)?.color||'#6B9FD4'
                  return (
                    <tr key={l.id}>
                      <td style={{color:'var(--muted)',fontSize:12}}>{l.date}</td>
                      <td style={{fontWeight:600}}>{l.name}</td>
                      <td>{l.phone}</td>
                      <td style={{color:'var(--muted)',fontSize:12}}>{l.email||'—'}</td>
                      <td><span className="tag">{l.lead_generator}</span></td>
                      <td><span style={{padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:agColor+'30',color:agColor}}>{l.assigned_to_name||'—'}</span></td>
                      <td>
                        <select value={l.lead_status||'Ringing'} onChange={e=>updateStatus(l.id,e.target.value)}
                          style={{background:`${SC[l.lead_status]||'#6b7280'}20`,border:`1px solid ${SC[l.lead_status]||'#6b7280'}`,color:SC[l.lead_status]||'var(--muted)',fontWeight:600,fontSize:12,padding:'4px 10px',borderRadius:20,cursor:'pointer',outline:'none'}}>
                          {LEAD_STATUSES.map(s=><option key={s} style={{background:'var(--surface2)',color:'var(--text)'}}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="Add New Lead" onClose={()=>setShowModal(false)}>
          <form onSubmit={handleAdd}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Lead Generator</label>
                <select className="form-input" value={form.lead_generator} onChange={e=>setForm({...form,lead_generator:e.target.value})}>
                  {LEAD_GENERATORS.map(g=><option key={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Client full name" required />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+1 555 000 0000" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="client@email.com" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn</label>
              <input className="form-input" value={form.linkedin} onChange={e=>setForm({...form,linkedin:e.target.value})} placeholder="linkedin.com/in/..." />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div className="form-group">
                <label className="form-label">Lead Source</label>
                <input className="form-input" value={form.lead_source} onChange={e=>setForm({...form,lead_source:e.target.value})} placeholder="e.g. LinkedIn, Referral" />
              </div>
              <div className="form-group">
                <label className="form-label">Assign To *</label>
                <select className="form-input" value={form.assigned_to_email} onChange={e=>setForm({...form,assigned_to_email:e.target.value})} required>
                  <option value="">Select Agent</option>
                  {AGENTS.map(a=><option key={a.email} value={a.email}>{a.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end',marginTop:8}}>
              <button type="button" className="btn btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving...':'Add Lead'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
