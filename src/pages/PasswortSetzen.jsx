import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function PasswortSetzen() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Supabase exchanged the token from the URL hash automatically on session init.
    // We just need to confirm an active session exists.
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        setReady(true)
      } else {
        setError('Der Link ist ungültig oder abgelaufen. Bitte einen neuen Reset-Link anfordern.')
      }
    })
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Das Passwort muss mindestens 8 Zeichen haben.')
      return
    }
    if (password !== confirm) {
      setError('Die Passwörter stimmen nicht überein.')
      return
    }
    setLoading(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setSuccess(true)
    setTimeout(() => navigate('/dashboard'), 2500)
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--color-bg-deep, #1a1612)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        backgroundColor: 'var(--color-bg-card, #211e19)',
        border: '1px solid rgba(139,110,62,0.2)',
        borderRadius: '4px',
        padding: '40px 32px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.18em', color: 'var(--color-gold, #b8975a)', marginBottom: '16px' }}>
            BEWUSSTSEIN.OHNE.LIMIT
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 300, color: 'var(--color-text-primary, #e8dfc8)', margin: 0 }}>
            Passwort festlegen
          </h1>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '4px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '0.85rem',
            color: '#ef4444',
            lineHeight: 1.5,
          }}>
            {error}
          </div>
        )}

        {success ? (
          <div style={{
            backgroundColor: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: '4px',
            padding: '16px',
            textAlign: 'center',
            fontSize: '0.9rem',
            color: '#22c55e',
            lineHeight: 1.6,
          }}>
            Passwort erfolgreich gesetzt. Du wirst weitergeleitet…
          </div>
        ) : ready ? (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted, #9b8e78)', marginBottom: '6px' }}>
                Neues Passwort
              </label>
              <input
                type="password"
                autoFocus
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mindestens 8 Zeichen"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  backgroundColor: 'var(--color-bg-deep, #1a1612)',
                  border: '1px solid rgba(139,110,62,0.3)',
                  borderRadius: '2px',
                  color: 'var(--color-text-primary, #e8dfc8)',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted, #9b8e78)', marginBottom: '6px' }}>
                Passwort bestätigen
              </label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Wiederholen"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  backgroundColor: 'var(--color-bg-deep, #1a1612)',
                  border: '1px solid rgba(139,110,62,0.3)',
                  borderRadius: '2px',
                  color: 'var(--color-text-primary, #e8dfc8)',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: 'var(--color-gold, #b8975a)',
                border: 'none',
                borderRadius: '2px',
                color: '#1a1612',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: loading ? 'wait' : 'pointer',
                opacity: loading ? 0.7 : 1,
                letterSpacing: '0.05em',
              }}
            >
              {loading ? 'Wird gespeichert…' : 'Passwort speichern'}
            </button>
          </form>
        ) : !error ? (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted, #9b8e78)', fontSize: '0.88rem' }}>
            Prüfe Link…
          </div>
        ) : null}
      </div>
    </div>
  )
}
