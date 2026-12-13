import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import analysisRoutes from './routes/analysis.js'
import chatRoutes from './routes/chat.js'
import webhookRoutes from './routes/webhooks.js'
import adminRoutes from './routes/admin.js'
import authRoutes from './routes/auth.js'
import workshopSsoRoutes from './routes/workshopSso.js'
import stripeRoutes from './routes/stripe.js'
import stripeWebhookRoutes from './routes/stripeWebhook.js'
import publicRoutes from './routes/public.js'
import cron from 'node-cron'
import { ensureTodayCollectiveDaily } from './lib/collectiveDaily.js'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const PORT = process.env.PORT || 3001

// Trust Railway's reverse proxy (needed for x-forwarded-proto)
app.set('trust proxy', 1)

// Redirect HTTP → HTTPS in production
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] === 'http') {
    return res.redirect(301, `https://${req.headers.host}${req.url}`)
  }
  next()
})

// Security headers
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  next()
})

app.use(cors())

// Raw body required for Stripe and ThriveCart webhook signature verification
app.use('/api/webhooks', express.raw({ type: 'application/json' }))
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }))
app.use(express.json())

app.use('/api/analysis', analysisRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/webhooks', webhookRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/auth', workshopSsoRoutes)
app.use('/api/stripe', stripeRoutes)
app.use('/api/stripe/webhook', stripeWebhookRoutes)
app.use('/api/public', publicRoutes)

// Health check for Railway
app.get('/health', (req, res) => res.json({ status: 'ok' }))

// Serve built frontend
const distPath = path.join(__dirname, '..', 'dist')
app.use(express.static(distPath))
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server läuft auf Port ${PORT}`)
  // Generate collective daily on startup (serves from cache if already exists)
  ensureTodayCollectiveDaily()
  // Regenerate every day at midnight Berlin time
  cron.schedule('0 0 * * *', ensureTodayCollectiveDaily, { timezone: 'Europe/Berlin' })
})
