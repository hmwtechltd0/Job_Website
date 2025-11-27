import React, { useEffect, useState } from 'react'
import { Button, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

export default function Admin({ token }: { token: string | null }) {
  const [users, setUsers] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])

  useEffect(() => {
    if (!token) return
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000/api') + '/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setUsers(d.users || []))
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000/api') + '/admin/payments', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setPayments(d.payments || []))
  }, [token])

  async function removeUser(id: number) {
    if (!token) return
    if (!confirm('Delete user?')) return
    await fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000/api') + `/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  return (
    <div>
      <Typography variant="h5" gutterBottom>Admin Dashboard</Typography>
      <Typography variant="h6">Users</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Admin</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map(u => (
            <TableRow key={u.id}>
              <TableCell>{u.id}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.name}</TableCell>
              <TableCell>{u.is_admin ? 'Yes' : 'No'}</TableCell>
              <TableCell><Button color="error" onClick={() => removeUser(u.id)}>Delete</Button></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Typography variant="h6" sx={{ marginTop: 3 }}>Payments</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Session</TableCell>
            <TableCell>User</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Created</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {payments.map(p => (
            <TableRow key={p.id}>
              <TableCell>{p.id}</TableCell>
              <TableCell>{p.stripe_session_id}</TableCell>
              <TableCell>{p.email || p.user_id}</TableCell>
              <TableCell>{p.amount_cents || ''}</TableCell>
              <TableCell>{p.status}</TableCell>
              <TableCell>{new Date(p.created_at).toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
