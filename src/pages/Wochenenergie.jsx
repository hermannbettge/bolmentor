import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import AnalysisDisplay from '../components/AnalysisDisplay.jsx'
import { supabase } from '../lib/supabase.js'
import { readSSEStream } from '../lib/sseReader.js'

function toLocalISO(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getMondayOfNextWeek() {
  const today = new Date()
  const day = today.getDay()
  const daysUntilMonday = day === 0 ? 1 : 8 - day
  const monday = new Date(today)
  monday.setDate(today.getDate() + daysUntilMonday)
  return toLocalISO(monday)
}

function getWeekLabel(mondayISO) {
  const monday = new Date(mondayISO + 'T00:00:00')
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const months = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez']
  return `${monday.getDate()}. ${months[monday.getMonth()]} – ${sunday.getDate()}. ${months[sunday.getMonth()]} ${sunday.getFullYear()}`
}

// Returns the Monday of the week containing a given date ISO string
function getMondayOfWeek(dateISO) {
  const d = new Date(dateISO + 'T00:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return toLocalISO(d)
}

export default function Wochenenergie() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkingExisting, setCheckingExisting] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState(getMondayOfNextWeek())

  const isAdmin = profile?.is_admin === true

  useEffect(() => {
    if (profile && !isAdmin) {
      navigate('/dashboard', { replace: true })
    }
  }, [profile, isAdmin])

  useEffect(() => {
    if (user && isAdmin) checkExistingAnalysis(selectedWeek)
  }, [user, isAdmin, selectedWeek])

  async function checkExistingAnalysis(weekKey) {
    setCheckingExisting(true)
    setAnalysis(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`/api/analysis/weekly?week=${weekKey}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const data = await res.json()
      if (data.content) setAnalysis(data.content)
    } catch {
      // No existing analysis
    } finally {
      setCheckingExisting(false)
    }
  }

  function handleWeekChange(val) {
    // val is the picked date — snap to Monday of that week
    const monday = getMondayOfWeek(val)
    setSelectedWeek(monday)
  }

  async function createAnalysis() {
    setLoading(true)
    setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/analysis/weekly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ week: selectedWeek }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Fehler beim Erstellen')
      }
      await readSSEStream(res, {
        onChunk: (text) => setAnalysis(text),
        onDone: (content) => setAnalysis(content),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!profile || !isAdmin) return null

  return (
    <div className="app-page">
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-gold-muted)', marginBottom: '12px' }}>
          Wochenenergie
        </div>
        <h1 style={{ color: 'var(--color-gold)', fontWeight: 300, fontSize: '2rem', marginBottom: '8px' }}>
          Energie der Woche
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
            {getWeekLabel(selectedWeek)}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-gold-muted)' }}>
              Woche ab
            </label>
            <input
              type="date"
              value={selectedWeek}
              onChange={e => handleWeekChange(e.target.value)}
              style={{
                backgroundColor: 'var(--color-bg-card, #1a1a1a)',
                border: '1px solid rgba(139,110,62,0.4)',
                borderRadius: '4px',
                padding: '6px 10px',
                color: 'var(--color-gold)',
                fontSize: '0.85rem',
                fontFamily: 'Inter, sans-serif',
                cursor: 'pointer',
              }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(220,53,69,0.1)', border: '1px solid rgba(220,53,69,0.3)', borderRadius: '4px', padding: '12px', marginBottom: '20px', color: '#ff6b6b', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {checkingExisting ? (
        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }} className="pulse-gold">Wird geladen...</div>
      ) : !analysis ? (
        <button
          onClick={createAnalysis}
          disabled={loading}
          style={{
            backgroundColor: loading ? 'transparent' : 'var(--color-gold)',
            color: loading ? 'var(--color-gold)' : '#000',
            border: loading ? '1px solid var(--color-gold)' : 'none',
            borderRadius: '4px',
            padding: '14px 32px',
            fontWeight: 500,
            fontSize: '1rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {loading ? (
            <span className="pulse-gold">Wochenenergie wird erstellt...</span>
          ) : (
            'Wochenenergie jetzt erstellen'
          )}
        </button>
      ) : (
        <>
          <AnalysisDisplay content={analysis} />
          <div style={{ display: 'flex', gap: '16px', marginTop: '32px', flexWrap: 'wrap' }}>
            <button
              onClick={() => { setAnalysis(null); createAnalysis() }}
              style={{
                border: '1px solid rgba(139,110,62,0.5)',
                color: 'var(--color-text-muted)',
                background: 'transparent',
                borderRadius: '4px',
                padding: '10px 24px',
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Erneut erstellen
            </button>
          </div>
        </>
      )}
    </div>
  )
}
