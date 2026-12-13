import Anthropic from '@anthropic-ai/sdk'
import { supabase } from './supabase.js'
import { calculateKin as calculateKinFromDate, civilDateISO } from '../../src/lib/mayanCalendar.js'
import { KNOWLEDGE_BASE } from '../../src/lib/knowledgeBase.js'
import { INTERPRETATION_RULES, REGEN_CONTEXT } from './mayaContext.js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const GERMAN_MONTHS = [
  'Januar','Februar','März','April','Mai','Juni',
  'Juli','August','September','Oktober','November','Dezember',
]

const COLLECTIVE_VERSION = 'v1'

// In-memory cache: dateStr -> { content, kin, kinLabel, dateLabel }
const memCache = new Map()

// In-flight mutex: dateStr -> Promise
const inFlight = new Map()

function cacheKey(dateStr) {
  return `collective_${COLLECTIVE_VERSION}_${dateStr}`
}

function buildCollectiveDailyPrompt(todayKin, dateLabel) {
  return `Du bist ein Maya Kalender Experte mit tiefem Verständnis des Tzolkin-Systems. Erstelle eine kollektive Tagesenergie-Analyse für alle Nutzer auf Deutsch.

HEUTIGE ENERGIE:
Datum: ${dateLabel}
Heutiges Kin: Kin ${todayKin.kin} – ${todayKin.tone} ${todayKin.seal}
Ton-Energie: ${todayKin.tonePower}

Die Analyse MUSS exakt diese 5 Abschnitte in GENAU DIESER REIHENFOLGE enthalten. Keine Umstellung, keine Auslassung:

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

ABSCHNITT 5 — IMMER ZULETZT:
## DEINE PERSÖNLICHE RESONANZ
Lade den Leser ein, die heutige Energie mit dem eigenen Geburts-Kin in Beziehung zu setzen. Was könnte dieser Tag für jemanden bedeuten, der heute eine besondere Resonanz mit Kin ${todayKin.kin} hat? Stelle 1–2 Reflexionsfragen, die zur Innenschau einladen. 2–3 Absätze, ohne konkrete Geburtsdaten.

STIL-REGELN (zwingend einhalten):
- Fließender Erzähltext in Absätzen. Keine Bullet-Points.
- Kurze Sätze dürfen für sich allein stehen.
- Keine Gedankenstriche. Kein Doppelpunkt mitten im Fließtext.
- ABSOLUT VERBOTEN: die Wörter "trägt", "tragen", "trägst", "getragen" in jeder Flexionsform.
- VERBOTEN: "sondern", "Es ist wichtig", "Du solltest", "Es ist an der Zeit".
- Fragen immer mit ❓ markieren.
- Warmer, direkter Ton.
- Keine persönlichen Geburtsdaten erwähnen.

Gesamtlänge: 500–650 Wörter.`
}

async function getFromSupabase(dateStr) {
  try {
    const { data } = await supabase
      .from('public_daily_cache')
      .select('content')
      .eq('date', cacheKey(dateStr))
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
      .upsert({ date: cacheKey(dateStr), content }, { onConflict: 'date' })
  } catch (e) {
    console.error('[collectiveDaily] cache write failed:', e.message)
  }
}

async function generateAndCache(dateStr) {
  const [year, mo, day] = dateStr.split('-').map(Number)
  const dateLabel = `${day}. ${GERMAN_MONTHS[mo - 1]} ${year}`
  const todayKin = calculateKinFromDate(dateStr)

  const prompt = buildCollectiveDailyPrompt(todayKin, dateLabel)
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
  const kinLabel = `${todayKin.tone} ${todayKin.seal}`
  const dateLabel2 = `${day}. ${GERMAN_MONTHS[mo - 1]} ${year}`
  const entry = { content, kin: todayKin.kin, kinLabel, dateLabel: dateLabel2 }
  memCache.set(dateStr, entry)
  await saveToSupabase(dateStr, content)
  return entry
}

// Returns { content, kin, kinLabel, dateLabel } for today (or given dateStr)
export async function getCollectiveDaily(dateStr) {
  if (!dateStr) dateStr = civilDateISO(new Date(), 'Europe/Berlin')

  const [year, mo, day] = dateStr.split('-').map(Number)
  const dateLabel = `${day}. ${GERMAN_MONTHS[mo - 1]} ${year}`
  const todayKin = calculateKinFromDate(dateStr)
  const kinLabel = `${todayKin.tone} ${todayKin.seal}`
  const meta = { kin: todayKin.kin, kinLabel, dateLabel }

  // 1. In-memory
  const mem = memCache.get(dateStr)
  if (mem) return mem

  // 2. Supabase
  const persisted = await getFromSupabase(dateStr)
  if (persisted) {
    const entry = { ...meta, content: persisted }
    memCache.set(dateStr, entry)
    return entry
  }

  // 3. Generate (serialize)
  if (inFlight.has(dateStr)) {
    return inFlight.get(dateStr)
  }

  const promise = generateAndCache(dateStr)
  inFlight.set(dateStr, promise)
  try {
    return await promise
  } finally {
    inFlight.delete(dateStr)
  }
}

// Called at startup and by cron
export async function ensureTodayCollectiveDaily() {
  const dateStr = civilDateISO(new Date(), 'Europe/Berlin')
  try {
    await getCollectiveDaily(dateStr)
    console.log(`[collectiveDaily] ${dateStr} bereit`)
  } catch (err) {
    console.error(`[collectiveDaily] Fehler beim Generieren für ${dateStr}:`, err.message)
  }
}
