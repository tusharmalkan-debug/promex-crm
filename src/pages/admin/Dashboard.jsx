import { useState, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Title, Tooltip, Legend
} from 'chart.js'
import { supabase } from '../../lib/supabase'
import { AGENTS } from '../../lib/constants'

ChartJS.register(CategoryScale,LinearScale,BarElement,LineElement,PointElement,Title,Tooltip,Legend)
ChartJS.defaults.color='#6b7280'
ChartJS.defaults.borderColor='#2a2f3f'
ChartJS.defaults.font.family='Inter'
ChartJS.defaults.font.size=11

const ha=(hex,a)=>{const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return `rgba(${r},${g},${b},${a})`}
const bOpts=(stacked=false)=>({responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{stacked,grid:{display:false},ticks:{color:'#6b7280'}},y:{stacked,grid:{color:'#1e2230'},ticks:{color:'#6b7280'}}}})
const sOpts={responsive:true,maintainAspectRatio:false,plugins:{legend:{display:true,labels:{color:'#9ca3af',boxWidth:12,padding:14}}},scales:{x:{stacked:true,grid:{display:false},ticks:{color:'#6b7280'}},y:{stacked:true,grid:{color:'#1e2230'},ticks:{color:'#6b7280'}}}}

function KPI({label,value,sub,color}){
  return(
    <div className="card" style={{borderTop:`3px solid ${color}`,flex:1,minWidth:130}}>
      <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--muted)',marginBottom:8}}>{label}</div>
      <div style={{fontSize:26,fontWeight:800}}>{value}</div>
      <div style={{fontSize:11,color:'var(--muted)',marginTop:4}}>{sub}</div>
    </div>
  )
}

export default function AdminDashboard(){
  const today=new Date().toISOString().split('T')[0]
  const [mode,setMode]=useState('single')
  const [sd,setSd]=useState(today)
  const [fd,setFd]=useState(today)
  const [td,setTd]=useState(today)
  const [active,setActive]=useState(new Set(AGENTS.map(a=>a.name)))
  const [data,setData]=useState(null)
  const [loading,setLoading]=useState(false)

  const dm=(d)=>{
    if(!d) return false
    const dk=typeof d==='string'?d.substring(0,10):new Date(d).toISOString().split('T')[0]
    return mode==='single'?dk===sd:dk>=fd&&dk<=td
  }

  const fetch=async()=>{
    setLoading(true)
    const[{data:leads},{data:followups},{data:closed},{data:reports}]=await Promise.all([
      supabase.from('leads').select('date,assigned_to_name,lead_generator'),
      supabase.from('followups').select('date,agent_name,lead_status'),
      supabase.from('closed_leads').select('date,agent_name,enrolled_amount'),
      supabase.from('daily_reports').select('date,agent_name,total_calls,total_talktime'),
    ])
    setData({leads:leads||[],followups:followups||[],closed:closed||[],reports:reports||[]})
    setLoading(false)
  }
  useEffect(()=>{fetch()},[])

  if(!data) return <div className="empty">Loading dashboard...</div>

  const al=AGENTS.filter(a=>active.has(a.name))
  const labels=al.map(a=>a.name.split(' ')[0])
  const colors=al.map(a=>a.color)
  const names=al.map(a=>a.name)

  const fl=data.leads.filter(r=>dm(r.date)&&active.has(r.assigned_to_name))
  const ff=data.followups.filter(r=>dm(r.date)&&active.has(r.agent_name))
  const fc=data.closed.filter(r=>dm(r.date)&&active.has(r.agent_name))
  const fr=data.reports.filter(r=>dm(r.date)&&active.has(r.agent_name))

  const kpis={
    leads:fl.length, followups:ff.length, closed:fc.length,
    enrolled:fc.reduce((s,r)=>s+Number(r.enrolled_amount||0),0),
    calls:fr.reduce((s,r)=>s+Number(r.total_calls||0),0),
  }

  const ag=(n,arr,k='assigned_to_name')=>arr.filter(r=>r[k]===n&&dm(r.date))
  const mkBar=(d,lbl)=>({labels,datasets:[{label:lbl,data:d,backgroundColor:colors.map(c=>ha(c,.85)),borderColor:colors,borderWidth:2,borderRadius:6}]})

  return(
    <div>
      <div className="page-header">
        <div><div className="page-title">Dashboard</div><div className="page-sub">Sales performance overview</div></div>
        <button className="btn btn-ghost btn-sm" onClick={fetch}>↺ Refresh</button>
      </div>

      {/* Filter bar */}
      <div className="card" style={{marginBottom:24,display:'flex',flexWrap:'wrap',gap:16,alignItems:'flex-end'}}>
        <div>
          <div className="form-label" style={{marginBottom:6}}>Date Mode</div>
          <div style={{display:'flex',gap:8}}>
            {['single','range'].map(m=>(
              <button key={m} onClick={()=>setMode(m)} className="btn btn-sm"
                style={{background:mode===m?'var(--accent)':'var(--surface2)',color:mode===m?'#fff':'var(--muted)',border:`1px solid ${mode===m?'var(--accent)':'var(--border)'}`}}>
                {m==='single'?'Single Date':'Date Range'}
              </button>
            ))}
          </div>
        </div>
        {mode==='single'
          ?<div><div className="form-label" style={{marginBottom:6}}>Date</div>
            <input className="form-input" type="date" style={{width:160}} value={sd} onChange={e=>setSd(e.target.value)} /></div>
          :<div style={{display:'flex',gap:10,alignItems:'center'}}>
            <div><div className="form-label" style={{marginBottom:6}}>From</div><input className="form-input" type="date" style={{width:150}} value={fd} onChange={e=>setFd(e.target.value)} /></div>
            <span style={{color:'var(--muted)',marginTop:20}}>→</span>
            <div><div className="form-label" style={{marginBottom:6}}>To</div><input className="form-input" type="date" style={{width:150}} value={td} onChange={e=>setTd(e.target.value)} /></div>
          </div>}
        <div>
          <div className="form-label" style={{marginBottom:6}}>Agents</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
            {AGENTS.map(a=>{
              const on=active.has(a.name)
              return(
                <span key={a.name} onClick={()=>{
                  const ns=new Set(active)
                  if(on&&ns.size===1) return
                  on?ns.delete(a.name):ns.add(a.name)
                  setActive(ns)
                }} style={{padding:'5px 14px',borderRadius:20,fontSize:12,fontWeight:600,cursor:'pointer',
                  background:on?a.color:'transparent',color:on?'#1a1a2e':'var(--muted)',
                  border:`2px solid ${on?a.color:'var(--border)'}`,opacity:on?1:.5,transition:'all .15s'}}>
                  {a.name.split(' ')[0]}
                </span>
              )
            })}
          </div>
        </div>
        <button className="btn btn-primary" onClick={fetch}>Apply</button>
      </div>

      {/* KPIs */}
      <div style={{display:'flex',gap:16,flexWrap:'wrap',marginBottom:24}}>
        <KPI label="Total Leads"     value={kpis.leads}     sub="Assigned in period"  color="var(--accent)"   />
        <KPI label="Total Calls"     value={kpis.calls}     sub="Across all agents"   color="var(--success)"  />
        <KPI label="Total Followups" value={kpis.followups} sub="Active pipeline"     color="var(--warning)"  />
        <KPI label="Closed Leads"    value={kpis.closed}    sub="Converted"           color="var(--danger)"   />
        <KPI label="Enrolled ($)"    value={"$"+kpis.enrolled.toLocaleString()} sub="Total revenue" color="var(--purple)" />
      </div>

      {/* Charts */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        {[
          {title:'Leads per Agent',    sub:'Total assigned',   d:mkBar(names.map(n=>ag(n,data.leads).length),'Leads')},
          {title:'Followups per Agent',sub:'Total followups',  d:mkBar(names.map(n=>ag(n,data.followups,'agent_name').length),'Followups')},
          {title:'Calls per Agent',    sub:'Total calls',      d:mkBar(names.map(n=>ag(n,data.reports,'agent_name').reduce((s,r)=>s+Number(r.total_calls||0),0),'Calls'))},
        ].map((c,i)=>(
          <div key={i} className="card">
            <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>{c.title}</div>
            <div style={{fontSize:11,color:'var(--muted)',marginBottom:16}}>{c.sub}</div>
            <div style={{height:220}}><Bar data={c.d} options={bOpts()} /></div>
          </div>
        ))}

        <div className="card">
          <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>Lead Source Split</div>
          <div style={{fontSize:11,color:'var(--muted)',marginBottom:16}}>Raj Patel vs Bulk</div>
          <div style={{height:220}}>
            <Bar data={{labels,datasets:[
              {label:'Raj Patel',data:names.map(n=>ag(n,data.leads).filter(r=>r.lead_generator==='Raj Patel').length),backgroundColor:'rgba(79,110,247,.85)',borderColor:'#4f6ef7',borderWidth:2,borderRadius:5},
              {label:'Bulk',data:names.map(n=>ag(n,data.leads).filter(r=>r.lead_generator==='Bulk').length),backgroundColor:'rgba(34,197,94,.85)',borderColor:'#22c55e',borderWidth:2,borderRadius:5},
            ]}} options={{...bOpts(),plugins:{legend:{display:true,labels:{color:'#9ca3af',boxWidth:12,padding:12}}}}} />
          </div>
        </div>

        <div className="card" style={{gridColumn:'1/-1'}}>
          <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>Followup Status Breakdown</div>
          <div style={{fontSize:11,color:'var(--muted)',marginBottom:16}}>Hot · Needs Push · Trust Issues · Others</div>
          <div style={{height:260}}>
            <Bar data={{labels,datasets:[
              {label:'Hot',data:names.map(n=>ag(n,data.followups,'agent_name').filter(r=>r.lead_status==='Hot').length),backgroundColor:'rgba(239,68,68,.85)',borderRadius:4,stack:'s'},
              {label:'Needs Push',data:names.map(n=>ag(n,data.followups,'agent_name').filter(r=>r.lead_status==='Needs Push').length),backgroundColor:'rgba(245,158,11,.85)',borderRadius:4,stack:'s'},
              {label:'Trust Issues',data:names.map(n=>ag(n,data.followups,'agent_name').filter(r=>r.lead_status==='Trust Issues').length),backgroundColor:'rgba(139,92,246,.85)',borderRadius:4,stack:'s'},
              {label:'Others',data:names.map(n=>ag(n,data.followups,'agent_name').filter(r=>r.lead_status==='Others').length),backgroundColor:'rgba(107,114,128,.85)',borderRadius:4,stack:'s'},
            ]}} options={sOpts} />
          </div>
        </div>

        <div className="card" style={{gridColumn:'1/-1'}}>
          <div style={{fontWeight:700,fontSize:13,marginBottom:2}}>Closed Leads & Enrolled Amount</div>
          <div style={{fontSize:11,color:'var(--muted)',marginBottom:16}}>Conversions and revenue per agent</div>
          <div style={{height:260}}>
            <Bar data={{labels,datasets:[
              {label:'Closed Leads',data:names.map(n=>ag(n,data.closed,'agent_name').length),backgroundColor:colors.map(c=>ha(c,.85)),borderColor:colors,borderWidth:2,borderRadius:6,yAxisID:'y'},
              {label:'Enrolled ($)',data:names.map(n=>ag(n,data.closed,'agent_name').reduce((s,r)=>s+Number(r.enrolled_amount||0),0)),type:'line',borderColor:'#a855f7',backgroundColor:'rgba(168,85,247,.1)',borderWidth:2,pointRadius:5,pointBackgroundColor:'#a855f7',tension:.4,fill:true,yAxisID:'y2'},
            ]}} options={{responsive:true,maintainAspectRatio:false,
              plugins:{legend:{display:true,labels:{color:'#9ca3af',boxWidth:12,padding:12}}},
              scales:{
                x:{grid:{display:false},ticks:{color:'#6b7280'}},
                y:{position:'left',grid:{color:'#1e2230'},ticks:{color:'#6b7280'},title:{display:true,text:'Leads',color:'#6b7280',font:{size:10}}},
                y2:{position:'right',grid:{drawOnChartArea:false},ticks:{color:'#a855f7'},title:{display:true,text:'$ Enrolled',color:'#a855f7',font:{size:10}}}
              }}} />
          </div>
        </div>
      </div>
    </div>
  )
}
