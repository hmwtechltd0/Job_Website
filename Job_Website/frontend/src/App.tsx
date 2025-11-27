import React, { useState, useEffect } from 'react'
import Login from './pages/Login'
import Jobs from './pages/Jobs'
import Admin from './pages/Admin'
import { getJobs } from './services/api'
import { Container, AppBar, Toolbar, Typography, Button } from '@mui/material'

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [jobs, setJobs] = useState<any[]>([])
  const [view, setView] = useState<'jobs'|'admin'>('jobs')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    getJobs().then(r => setJobs(r.jobs || []))
  }, [])

  useEffect(() => {
    if (token) {
      fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000/api') + '/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setUser(d.user)).catch(() => setUser(null))
    } else {
      setUser(null)
    }
  }, [token])

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Remote Job Board</Typography>
          <Button color="inherit" onClick={() => setView('jobs')}>Jobs</Button>
          {user?.is_admin && <Button color="inherit" onClick={() => setView('admin')}>Admin</Button>}
          {!token ? null : <Button color="inherit" onClick={() => { setToken(null); localStorage.removeItem('token') }}>Logout</Button>}
        </Toolbar>
      </AppBar>
      <Container sx={{ paddingY: 3 }}>
        {!token ? (
          <Login onLogin={(t) => { setToken(t); localStorage.setItem('token', t) }} />
        ) : (
          <div />
        )}
        {view === 'jobs' && <Jobs jobs={jobs} token={token} />}
        {view === 'admin' && <Admin token={token} />}
      </Container>
    </div>
  )
}
