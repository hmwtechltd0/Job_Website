import React, { useState } from 'react'
import { login, register } from '../services/api'
import { TextField, Button, Box } from '@mui/material'

export default function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [isRegister, setIsRegister] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      if (isRegister) {
        await register(email, password, name)
        const r = await login(email, password)
        onLogin(r.token)
      } else {
        const r = await login(email, password)
        onLogin(r.token)
      }
    } catch (err: any) {
      alert(err?.response?.data?.error || err.message)
    }
  }

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxWidth: 360, marginY: 2 }}>
      <TextField label="Email" value={email} onChange={e => setEmail(e.target.value)} />
      {isRegister && <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />}
      <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="contained" type="submit">{isRegister ? 'Register' : 'Login'}</Button>
        <Button variant="outlined" onClick={() => setIsRegister(!isRegister)}>{isRegister ? 'Have an account?' : 'Create account'}</Button>
      </Box>
    </Box>
  )
}
