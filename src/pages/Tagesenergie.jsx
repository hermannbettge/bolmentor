import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { calculateKin, civilDateISO } from '../lib/mayanCalendar.js'
import AnalysisDisplay from '../components/AnalysisDisplay.jsx'
import PDFDownloadButton from '../components/PDFDownloadButton.jsx'
import { supabase } from '../lib/supabase.js'
import { readSSEStream } from '../lib/sseReader.js'

function todayISO() {
  return civilDateISO(new Date(), 'Europe/Berlin')
}

export default function Tagesenergie() {
  const { user, profile } = useAuth()
  const isAdmin = profile?.is_admin === true

  const [selectedDate, setSelectedDate] = useState(todayISO())
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkingExisting, setCheckingExisting] = useState(true)

  const displayKin = calculateKin(selectedDate)
  const birthKin = profile?.birth_date ? calculateKin(profile.birth_date) : null

  const dateLabel = new Date(selectedDate + 'T00:00:00').toLocaleDateString('de-DE', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  useEffect(() => {
    checkExistingAnalysis(selectedDate)
  }, [user, selectedDate])

  async function checkExistingAnalysis(date) {
    if (!user) return
    setCheckingExisting(true)
    setAnalysis(null)
    setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`/api/analysis/daily?date=${date}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      if (data.content) setAnalysis(data.content)
    } catch (err) {
      setError(err.message)
    } finally {
      setCheckingExisting(false)
    }
  }

  async function createAnalysis() {
    setLoading(true)
    setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/analysis/daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ date: selectedDate }),
      })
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

  function handleDateChange(val) {
    setSelectedDate(val)
  }

  if (checkingExisting) {
    return (
      <div className="app-page">
        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }} className="pulse-gold">Wird geladen...</div>
      </div>
    )
  }

  return (
    <div className="app-page">
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-gold-muted)', marginBottom: '12px' }}>
          Tagesenergie
        </div>
        <h1 style={{ color: 'var(--color-gold)', fontWeight: 300, fontSize: '2rem', marginBottom: '8px' }}>
          Energie für {selectedDate === todayISO() ? 'heute' : 'den gewählten Tag'}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: '0 0 8px' }}>
          {dateLabel}
        </p>
      </div>

      {/* Admin-only date picker */}
      {isAdmin && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
          <input
            type="date"
            value={selectedDate}
            onChange={e => handleDateChange(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-card, rgba(255,255,255,0.05))',
              border: '1px solid rgba(139,110,62,0.4)',
              borderRadius: '6px',
              padding: '9px 13px',
              color: 'var(--color-text)',
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          />
          {selectedDate !== todayISO() && (
            <button
              onClick={() => handleDateChange(todayISO())}
              style={{ background: 'none', border: 'none', color: 'var(--color-gold)', fontSize: '0.82rem', cursor: 'pointer', padding: 0 }}
            >
              Heute
            </button>
          )}
        </div>
      )}

      <div style={{ marginBottom: '32px' }}>
        <div style={{ color: 'var(--color-gold)', fontSize: '1.4rem', fontWeight: 300, marginBottom: '4px' }}>
          Kin {displayKin.kin} – {displayKin.tone} {displayKin.seal}
        </div>
        {birthKin && (
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
            Dein Geburts-Kin: Kin {birthKin.kin} – {birthKin.tone} {birthKin.seal}
          </div>
        )}
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(220,53,69,0.1)', border: '1px solid rgba(220,53,69,0.3)', borderRadius: '4px', padding: '12px', marginBottom: '20px', color: '#ff6b6b', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {!analysis ? (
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
            <span className="pulse-gold">Analyse wird erstellt...</span>
          ) : (
            'Tagesenergie jetzt erstellen'
          )}
        </button>
      ) : (
        <>
          <AnalysisDisplay content={analysis} />

          <div style={{ display: 'flex', gap: '16px', marginTop: '32px', flexWrap: 'wrap' }}>
            <PDFDownloadButton
              content={analysis}
              analysisType="daily"
              userName={profile?.name || 'Analyse'}
              date={dateLabel}
            />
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
