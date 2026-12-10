import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '../lib/supabase.js'
import { calculateKin as calculateKinFromDate, civilDateISO } from '../../src/lib/mayanCalendar.js'
import { KNOWLEDGE_BASE } from '../../src/lib/knowledgeBase.js'
import { INTERPRETATION_RULES, REGEN_CONTEXT } from '../lib/mayaContext.js'

const router = Router()

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const GERMAN_MONTHS = [
  'Januar','Februar','März','April','Mai','Juni',
  'Juli','August','September','Oktober','November','Dezember',
]

// In-memory cache: dateStr -> { content }
const memCache = new Map()

// In-flight mutex: dateStr -> Promise<string>
const inFlight = new Map()

// Rate limiter: ip -> { count, resetAt }
const rateLimiter = new Map()
const RATE_LIMIT = 30
const RATE_WINDOW_MS = 60 * 1000

setInterval(() => {
  const now = Date.now()
  for (const [ip, entry] of rateLimiter) {
    if (now > entry.resetAt) rateLimiter.delete(ip)
  }
}, 5 * 60 * 1000)

function checkRateLimit(ip) {
  const now = Date.now()
  const entry = rateLimiter.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimiter.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

function buildPublicDailyPrompt(todayKin, dateLabel) {
  return `Du bist ein Maya Kalender Experte mit tiefem Verständnis des Tzolkin-Systems. Erstelle eine allgemeine, kollektive Tagesenergie-Analyse auf Deutsch. Diese Analyse richtet sich an alle Menschen — ohne persönliche Geburtsdaten.

HEUTIGE ENERGIE:
Datum: ${dateLabel}
Heutiges Kin: Kin ${todayKin.kin} – ${todayKin.tone} ${todayKin.seal}
Ton-Energie: ${todayKin.tonePower}

Die Analyse MUSS exakt diese 4 Abschnitte in GENAU DIESER REIHENFOLGE enthalten:

ABSCHNITT 1:
## HEUTIGE ENERGIE
Beginne mit einer Frage oder einem Satz, der aufhorchen lässt. Dann mehrere Absätze in fließendem Erzähltext über die kollektive Energie des Tages. Was bedeuten Siegel und Ton zusammen? Welche Themen tauchen auf? Wie fühlen sich Menschen heute? Stelle 2–3 echte Reflexionsfragen — markiere jede mit ❓. Schreibe wie ein persönliches Gespräch: warm, direkt, klar. Dieser Abschnitt soll 300–400 Wörter umfassen.

ABSCHNITT 2:
## FOKUS DES TAGES
Ein konkretes Thema für heute. 2–3 Absätze in Fließtext. Konkret, nicht abstrakt.

ABSCHNITT 3:
## KÖRPER & ENERGIE
Wie äußert sich die heutige Energie körperlich? Eine Frage mit ❓. 1–2 kurze Absätze.

ABSCHNITT 4:
## AFFIRMATION DES TAGES
Eine kraftvolle kollektive Affirmation für alle Menschen an diesem Tag. Kursiv formatiert. In der Du-Form.

STIL-REGELN (zwingend einhalten):
- Fließender Erzähltext in Absätzen. Keine Bullet-Points.
- Kurze Sätze dürfen für sich allein stehen.
- Keine Gedankenstriche. Kein Doppelpunkt mitten im Fließtext.
- ABSOLUT VERBOTEN: die Wörter "trägt", "tragen", "trägst", "getragen" in jeder Flexionsform.
- VERBOTEN: "sondern", "Es ist wichtig", "Du solltest", "Es ist an der Zeit".
- Fragen immer mit ❓ markieren.
- Warmer, direkter Ton.
- Keine persönlichen Geburtsdaten, kein persönliches Kin erwähnen.

Gesamtlänge: 400–500 Wörter.`
}

async function getFromSupabase(dateStr) {
  try {
    const { data } = await supabase
      .from('public_daily_cache')
      .select('content')
      .eq('date', dateStr)
      .maybeSingle()
    return data?.content || null
  } catch {
    return null
  }
}

async function saveToSupabase(dateStr, content) {
  try {
    await supabase
      .from('public_daily_cache')
      .upsert({ date: dateStr, content }, { onConflict: 'date' })
  } catch (e) {
    console.error('[public/daily] cache write failed:', e.message)
  }
}

async function generateAndCache(dateStr, dateLabel) {
  const todayKin = calculateKinFromDate(dateStr)
  const prompt = buildPublicDailyPrompt(todayKin, dateLabel)

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 6000,
    system: `${INTERPRETATION_RULES}\n\n${KNOWLEDGE_BASE}\n\n${REGEN_CONTEXT}`,
    messages: [{ role: 'user', content: prompt }],
  })

  if (message.stop_reason === 'max_tokens') {
    throw new Error('Generierung wegen Ausgabelänge abgebrochen.')
  }

  const content = message.content[0].text
  memCache.set(dateStr, { content })
  await saveToSupabase(dateStr, content)
  return content
}

// GET /api/public/daily
// Public endpoint — no auth required. Returns the general daily energy for today (Europe/Berlin).
router.get('/daily', async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown'

  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Zu viele Anfragen. Bitte kurz warten.' })
  }

  try {
    const dateStr = civilDateISO(new Date(), 'Europe/Berlin')
    const [year, mo, day] = dateStr.split('-').map(Number)
    const dateLabel = `${day}. ${GERMAN_MONTHS[mo - 1]} ${year}`
    const todayKin = calculateKinFromDate(dateStr)
    const kinLabel = `${todayKin.tone} ${todayKin.seal}`

    const meta = { date: dateStr, dateLabel, kin: todayKin.kin, kinLabel }

    // 1. In-memory cache
    const mem = memCache.get(dateStr)
    if (mem) {
      return res.json({ ...meta, content: mem.content, cached: true })
    }

    // 2. Supabase persistent cache
    const persisted = await getFromSupabase(dateStr)
    if (persisted) {
      memCache.set(dateStr, { content: persisted })
      return res.json({ ...meta, content: persisted, cached: true })
    }

    // 3. Generate — serialize concurrent requests for the same date
    if (inFlight.has(dateStr)) {
      const content = await inFlight.get(dateStr)
      return res.json({ ...meta, content, cached: false })
    }

    const promise = generateAndCache(dateStr, dateLabel)
    inFlight.set(dateStr, promise)
    try {
      const content = await promise
      return res.json({ ...meta, content, cached: false })
    } finally {
      inFlight.delete(dateStr)
    }

  } catch (err) {
    console.error('[public/daily] error:', err.message)
    return res.status(500).json({
      error: 'Die Tagesenergie konnte momentan nicht geladen werden. Bitte erneut versuchen.',
    })
  }
})

export default router
