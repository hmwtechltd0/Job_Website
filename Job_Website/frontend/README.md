# Frontend (React + Vite)

Run frontend locally:

```powershell
cd frontend
npm install
npm run dev
```

Environment:
- `VITE_API_URL` optional (defaults to `http://localhost:4000/api`)
- `VITE_SOCKET_URL` optional (defaults to `http://localhost:4000`)

Stripe Setup (client + server):
- Set `VITE_STRIPE_PRICE_ID` in frontend environment to the Price ID you'll charge for promotions.
- Set `STRIPE_SECRET` and `STRIPE_WEBHOOK_SECRET` in backend environment (see `backend/.env.example`).
- Configure a webhook in the Stripe dashboard to point to `https://<your-backend>/api/payments/webhook` and use the webhook secret in `STRIPE_WEBHOOK_SECRET`.

