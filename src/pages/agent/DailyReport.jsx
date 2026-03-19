import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function AgentReport(){
  const {profile}=useAuth()
  const today=new Date().toISOString().split('T')[0]
  const [reports,setReports]=useState([])
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [form,setForm]=useState({date:today,total_calls:'',total_talktime:''})
  const [msg,setMsg]=useState('')

  const fetch=async()=>{
    setLoading(true)
    const{data}=await supabase.from('daily_reports').select('*')
      .eq('agent_id',profile?.id).order('date',{ascending:false}).limit(30)
    setReports(data||[]); setLoading(false)
  }
  useEffect(()=>{if(profile)fetch()},[profile])

  const handleSubmit=async(e)=>{
    e.preventDefault(); setSaving(true); setMsg('')
    const existing=reports.find(r=>r.date===form.date)
    if(existing){
      await supabase.from('daily_reports').update({
        total_calls:Number(form.total_calls)||0,
        total_talktime:form.total_talktime||'0'
      }).eq('id',existing.id)
      setMsg('Report updated!')
    } else {
      await supabase.from('daily_reports').insert({
        date:form.date, agent_id:profile.id, agent_name:profile.name,
        total_calls:Number(form.total_calls)||0,
        total_talktime:form.total_talktime||'0'
      })
      setMsg('Report saved!')
    }
    fetch(); setSaving(false)
    setTimeout(()=>setMsg(''),3000)
  }

  const totalCalls=reports.reduce((s,r)=>s+Number(r.total_calls||0),0)

  return(
    <div>
      <div className="page-header">
        <div><div className="page-title">Daily Report</div><div className="page-sub">Log your daily calls and talktime</div></div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:24}}>
        <div className="card" style={{borderTop:'3px solid var(--accent)'}}>
          <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--muted)',marginBottom:8}}>Total Calls (30 days)</div>
          <div style={{fontSize:32,fontWeight:800}}>{totalCalls}</div>
        </div>
        <div className="card" style={{borderTop:'3px solid var(--success)'}}>
          <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--muted)',marginBottom:8}}>Reports Submitted</div>
          <div style={{fontSize:32,fontWeight:800}}>{reports.length}</div>
        </div>
      </div>

      <div className="card" style={{marginBottom:24,maxWidth:480}}>
        <div style={{fontWeight:700,fontSize:15,marginBottom:20}}>
          {reports.find(r=>r.date===form.date)?'Update':'Add'} Daily Report
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date}
              onChange={e=>setForm({...form,date:e.target.value})} required />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <div className="form-group">
              <label className="form-label">Total Calls</label>
              <input className="form-input" type="number" min="0" value={form.total_calls}
                onChange={e=>setForm({...form,total_calls:e.target.value})}
                placeholder="0" required />
            </div>
            <div className="form-group">
              <label className="form-label">Total Talktime</label>
              <input className="form-input" value={form.total_talktime}
                onChange={e=>setForm({...form,total_talktime:e.target.value})}
                placeholder="e.g. 45 or 1:30" />
            </div>
          </div>
          {msg && (
            <div style={{padding:'8px 12px',background:'rgba(34,197,94,.1)',color:'var(--success)',borderRadius:'var(--radius-sm)',fontSize:12,marginBottom:12}}>
              ✓ {msg}
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving?'Saving...':'Save Report'}
          </button>
        </form>
      </div>

      <div className="card" style={{padding:0}}>
        <div style={{padding:'14px 20px',borderBottom:'1px solid var(--border)',fontWeight:700,fontSize:14}}>
          Recent Reports
        </div>
        <div className="table-wrap">
          {loading?<div className="empty">Loading...</div>:reports.length===0?(
            <div className="empty"><div className="empty-icon">📈</div>No reports yet</div>
          ):(
            <table>
              <thead><tr><th>Date</th><th>Total Calls</th><th>Talktime</th></tr></thead>
              <tbody>
                {reports.map(r=>(
                  <tr key={r.id} style={{cursor:'pointer'}} onClick={()=>setForm({date:r.date,total_calls:r.total_calls||'',total_talktime:r.total_talktime||''})}>
                    <td style={{fontWeight:600}}>{r.date}</td>
                    <td><span style={{color:'var(--accent)',fontWeight:700}}>{r.total_calls}</span></td>
                    <td style={{color:'var(--muted)'}}>{r.total_talktime||'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {reports.length>0&&<div style={{padding:'10px 20px',borderTop:'1px solid var(--border)',fontSize:12,color:'var(--muted)'}}>
          Click any row to edit that report
        </div>}
      </div>
    </div>
  )
}
