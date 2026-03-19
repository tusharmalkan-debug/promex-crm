import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Layout from './components/Layout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminLeads from './pages/admin/Leads'
import AdminAgents from './pages/admin/Agents'
import AdminClosed from './pages/admin/ClosedLeads'
import AgentLeads from './pages/agent/MyLeads'
import AgentFollowups from './pages/agent/MyFollowups'
import AgentReport from './pages/agent/DailyReport'

function AppRoutes() {
  const { user, profile, loading } = useAuth()

  if (loading) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',flexDirection:'column',gap:16,background:'#0d0f14'}}>
      <div style={{width:40,height:40,border:'3px solid #2a2f3f',borderTopColor:'#4f6ef7',borderRadius:'50%',animation:'spin .7s linear infinite'}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <span style={{color:'#6b7280',fontSize:13}}>Loading Promex CRM...</span>
    </div>
  )

  if (!user || !profile) return (
    <Routes>
      <Route path="*" element={<Login />} />
    </Routes>
  )

  if (profile.role === 'admin') return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/leads" element={<AdminLeads />} />
        <Route path="/agents" element={<AdminAgents />} />
        <Route path="/closed" element={<AdminClosed />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  )

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/my-leads" />} />
        <Route path="/my-leads" element={<AgentLeads />} />
        <Route path="/my-followups" element={<AgentFollowups />} />
        <Route path="/daily-report" element={<AgentReport />} />
      </Route>
      <Route path="*" element={<Navigate to="/my-leads" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
