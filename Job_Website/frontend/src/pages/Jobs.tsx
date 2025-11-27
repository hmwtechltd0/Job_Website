import React, { useEffect, useState } from 'react'
import { connectSocket, apply, createCheckoutSession } from '../services/api'
import { Card, CardContent, CardActions, Typography, Button, Grid } from '@mui/material'

export default function Jobs({ jobs: initial, token }: { jobs: any[]; token: string | null }) {
  const [jobs, setJobs] = useState(initial || [])
  useEffect(() => {
    const socket = connectSocket()
    socket.on('job:posted', (job: any) => {
      setJobs(prev => [job, ...prev])
    })
    socket.on('application:created', (data: any) => {
      console.log('application', data)
    })
    return () => { socket.disconnect() }
  }, [])

  async function onApply(id: number) {
    if (!token) return alert('Please login to apply')
    try {
      const r = await apply(id, token)
      alert('Applied!')
      console.log(r)
    } catch (err: any) {
      alert(err?.response?.data?.error || err.message)
    }
  }

  async function onPromote(jobId: number) {
    if (!token) return alert('Please login to promote')
    const priceId = (import.meta.env.VITE_STRIPE_PRICE_ID as string) || ''
    if (!priceId) return alert('Missing VITE_STRIPE_PRICE_ID')
    try {
      const successUrl = window.location.origin + '/?checkout=success'
      const cancelUrl = window.location.origin + '/?checkout=cancel'
      // optional: include userId if available; backend will still record session id
      const res = await createCheckoutSession(priceId, successUrl, cancelUrl, undefined)
      if (res.url) window.location.href = res.url
    } catch (err: any) {
      alert(err?.response?.data?.error || err.message)
    }
  }

  const priceLabel = import.meta.env.VITE_STRIPE_PRICE_LABEL || 'Promote for fixed price'
  return (
    <div>
      <Typography variant="h4" gutterBottom>Jobs</Typography>
      {jobs.length === 0 && <div>No jobs yet.</div>}
      <Grid container spacing={2}>
        {jobs.map(job => (
          <Grid item xs={12} md={6} key={job.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{job.title}</Typography>
                <Typography variant="subtitle2">{job.company} {job.remote ? '(Remote)' : ''}</Typography>
                <Typography variant="body2" sx={{ marginTop: 1 }}>{job.description}</Typography>
              </CardContent>
              <CardActions>
                <Button onClick={() => onApply(job.id)}>Apply</Button>
                <Button color="primary" variant="contained" onClick={() => onPromote(job.id)}>{priceLabel}</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </div>
  )
}
