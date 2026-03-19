export const C={bg:'#0d0f14',surface:'#161920',surface2:'#1e2230',border:'#2a2f3f',text:'#e8eaf0',muted:'#6b7280',accent:'#4f6ef7',orange:'#E8670A',navy:'#0D1B3E',success:'#22c55e',warning:'#f59e0b',danger:'#ef4444',purple:'#a855f7'}
export const card={background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,padding:'20px 24px'}
export const input={background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:'9px 14px',fontSize:13,fontFamily:'Inter,sans-serif',outline:'none',width:'100%'}
export const btn={
  primary:{background:C.accent,color:'#fff',border:'none',borderRadius:8,padding:'9px 20px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'Inter,sans-serif'},
  danger:{background:C.danger,color:'#fff',border:'none',borderRadius:8,padding:'9px 20px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'Inter,sans-serif'},
  ghost:{background:'transparent',color:C.muted,border:`1px solid ${C.border}`,borderRadius:8,padding:'9px 20px',fontSize:13,fontWeight:500,cursor:'pointer',fontFamily:'Inter,sans-serif'},
  orange:{background:C.orange,color:'#fff',border:'none',borderRadius:8,padding:'9px 20px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'Inter,sans-serif'},
  success:{background:C.success,color:'#fff',border:'none',borderRadius:8,padding:'9px 20px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'Inter,sans-serif'},
}
export const badge=(color)=>({display:'inline-block',padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:color+'22',color:color,border:`1px solid ${color}44`})
export const statusColor=(s)=>({Ringing:'#f59e0b',Followups:'#4f6ef7','Not Interested':'#ef4444','Not Eligible':'#6b7280',Others:'#9B7FC7',Hot:'#ef4444','Needs Push':'#f59e0b','Trust Issues':'#9B7FC7',Closed:'#22c55e'}[s]||'#6b7280')
