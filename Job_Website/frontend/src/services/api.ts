import axios from 'axios'
import { io, Socket } from 'socket.io-client'

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' })

export async function login(email: string, password: string) {
  const r = await API.post('/auth/login', { email, password })
  return r.data
}

export async function register(email: string, password: string, name?: string) {
  const r = await API.post('/auth/register', { email, password, name })
  return r.data
}

export async function getJobs() {
  const r = await API.get('/jobs')
  return r.data
}

export async function apply(jobId: number, token: string, cover?: string) {
  const r = await API.post(`/jobs/${jobId}/apply`, { cover_letter: cover }, { headers: { Authorization: `Bearer ${token}` } })
  return r.data
}

export function connectSocket(): Socket {
  return io((import.meta.env.VITE_SOCKET_URL as string) || 'http://localhost:4000')
}

export async function createCheckoutSession(priceId: string, successUrl: string, cancelUrl: string, userId?: number) {
  const r = await API.post('/payments/create-checkout-session', { priceId, successUrl, cancelUrl, userId })
  return r.data
}

export default API
