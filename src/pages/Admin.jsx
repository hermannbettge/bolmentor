import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { useNavigate } from 'react-router-dom'
import { useIsMobile } from '../hooks/useIsMobile.js'
import { supabase } from '../lib/supabase.js'

const ANALYSIS_TYPES = [
  { key: 'business', label: 'Business' },
  { key: 'health', label: 'Gesundheit' },
  { key: 'family', label: 'Familie' },
  { key: 'selfexpression', label: 'Selbstausdruck' },
  { key: 'finance', label: 'Finanzen' },
  { key: 'career', label: 'Karriere' },
  { key: 'lifephases', label: 'Lebensphasen' },
  { key: 'partnership', label: 'Partnerschaftsanalyse' },
  { key: 'relationship', label: 'Beziehungsmuster' },
  { key: 'events', label: 'Ereignis-Analysen' },
  { key: 'yearly_select', label: 'Jahres-Auswahl' },
]

const TRIAL_DAYS = 3

function getSubscriptionStatus(u) {
  if (!u.membership_active) return { label: 'Inaktiv', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' }
  if (!u.subscription_plan) return { label: 'Aktiv', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' }

  const inTrial = u.membership_start &&
    Date.now() < new Date(u.membership_start).getTime() + TRIAL_DAYS * 86400000

  if (u.subscription_plan === 'annual' && inTrial) {
    if (u.subscription_cancel_at_period_end) {
      return { label: 'Testabo gekündigt', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' }
    }
    return { label: 'Testabo läuft', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' }
  }
  if (u.subscription_plan === 'annual') {
    return { label: 'Jährlich aktiv', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' }
  }
  if (u.subscription_plan === 'monthly') {
    return { label: 'Monatlich aktiv', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' }
  }
  return { label: 'Aktiv', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' }
}

function SubscriptionBadge({ user }) {
  const s = getSubscriptionStatus(user)
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: '20px',
      fontSize: '0.7rem',
      fontWeight: 600,
      backgroundColor: s.bg,
      color: s.color,
      whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

const EVENT_CATEGORY_LABELS = {
  land: 'Land / Nation', job: 'Job / Karriere', beziehung: 'Beziehung / Partnerschaft',
  unternehmen: 'Unternehmen / Projekt', kauf: 'Kauf / Besitz', sonstiges: 'Ereignis',
}

const ANALYSIS_LABELS_MAP = {
  business: 'Business', health: 'Gesundheit', family: 'Familie',
  selfexpression: 'Selbstausdruck', finance: 'Finanzen', career: 'Karriere',
  lifephases: 'Lebensphasen', partnership: 'Partnerschaftsanalyse',
  relationship: 'Beziehungsmuster', events: 'Ereignis-Analysen', yearly_select: 'Jahres-Auswahl',
}

function ProfilePopup({ user, onClose }) {
  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const purchased = user.purchased_analyses || []
  const sub = getSubscriptionStatus(user)

  useEffect(() => {
    apiCall(`/users/${user.id}/events`).then(data => setEvents(data || [])).catch(() => {}).finally(() => setEventsLoading(false))
  }, [user.id])

  const Row = ({ label, value }) => value ? (
    <div style={{ display: 'flex', gap: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border)', marginBottom: '8px' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', minWidth: '150px', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '0.82rem', color: 'var(--text-1)', wordBreak: 'break-word' }}>{value}</span>
    </div>
  ) : (
    <div style={{ display: 'flex', gap: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border)', marginBottom: '8px' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', minWidth: '150px', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '0.82rem', color: 'rgba(239,68,68,0.6)', fontStyle: 'italic' }}>nicht ausgefüllt</span>
    </div>
  )

  const fmt = (d) => d ? new Date(d).toLocaleDateString('de-DE') : null

  const sectionTitle = (title) => (
    <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '12px', paddingBottom: '6px', borderBottom: '2px solid rgba(var(--accent-rgb,184,151,90),0.2)' }}>
      {title}
    </div>
  )

  return (
    <div
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 2000, padding: '24px 16px 48px', overflowY: 'auto' }}
      onClick={onClose}
    >
      <div
        style={{ backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: '6px', maxWidth: '600px', width: '100%', overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-card)' }}>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--text-1)', marginBottom: '4px' }}>
              {user.name || '(kein Name)'} {user.last_name ? user.last_name : ''}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <SubscriptionBadge user={user} />
              {user.must_change_password && (
                <span style={{ padding: '2px 10px', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 600, backgroundColor: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                  Passwort-Änderung ausstehend
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0 0 16px' }}>✕</button>
        </div>

        <div style={{ padding: '28px' }}>

          {/* Persönliche Daten */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle('Persönliche Daten')}
            <Row label="Vorname" value={user.name} />
            <Row label="Nachname" value={user.last_name} />
            <Row label="Geburtsdatum" value={fmt(user.birth_date)} />
            <Row label="Mobilnummer" value={user.phone} />
            <Row label="Registriert am" value={fmt(user.created_at)} />
          </div>

          {/* Partnerdaten */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle('Partnerdaten')}
            <Row label="Vorname Partner/in" value={user.partner_first_name} />
            <Row label="Nachname Partner/in" value={user.partner_last_name} />
            <Row label="Geburtsdatum Partner/in" value={fmt(user.partner_birth_date)} />
          </div>

          {/* Adresse */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle('Adresse')}
            <Row label="Straße / Hausnummer" value={user.address} />
            <Row label="PLZ" value={user.zip} />
            <Row label="Ort" value={user.city} />
          </div>

          {/* Maya Profil */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle('Maya Profil')}
            {user.birth_date ? (
              <div style={{ padding: '14px', backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-2)' }}>
                Geburtsdatum vorhanden — Maya-Profil wird aus dem Geburtsdatum berechnet.
              </div>
            ) : (
              <div style={{ padding: '14px', backgroundColor: 'rgba(239,68,68,0.06)', borderRadius: '4px', border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.82rem', color: 'rgba(239,68,68,0.7)' }}>
                Kein Geburtsdatum hinterlegt — kein Maya-Profil verfügbar.
              </div>
            )}
          </div>

          {/* Mitgliedschaft */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle('Mitgliedschaft')}
            <Row label="Abo-Status" value={sub.label} />
            <Row label="Tarif" value={user.subscription_plan === 'annual' ? 'Jahrestarif' : user.subscription_plan === 'monthly' ? 'Monatstarif' : null} />
            <Row label="Aktiv seit" value={fmt(user.membership_start)} />
            <Row label="Aktiv bis" value={fmt(user.membership_end)} />
          </div>

          {/* Freigeschaltete Analysen */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle(`Freigeschaltete Analysen (${purchased.filter(k => k !== 'compatibility').length})`)}
            {purchased.filter(k => k !== 'compatibility').length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontStyle: 'italic' }}>Keine Zusatzanalysen freigeschaltet</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {purchased.filter(k => k !== 'compatibility').map(k => (
                  <span key={k} style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '20px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.1)', color: 'var(--accent)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)' }}>
                    {ANALYSIS_LABELS_MAP[k] || k}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Ereignisse */}
          <div style={{ marginBottom: '28px' }}>
            {sectionTitle(`Angelegte Ereignisse (${eventsLoading ? '…' : events.length})`)}
            {eventsLoading ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>Lädt…</div>
            ) : events.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontStyle: 'italic' }}>Keine Ereignisse angelegt</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {events.map(ev => (
                  <div key={ev.id} style={{ padding: '12px 14px', backgroundColor: 'var(--bg-card)', borderRadius: '3px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-1)', marginBottom: '2px' }}>{ev.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>
                          {EVENT_CATEGORY_LABELS[ev.category] || ev.category} · {new Date(ev.event_date).toLocaleDateString('de-DE')}
                        </div>
                        {ev.description && <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginTop: '3px' }}>{ev.description}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rechte */}
          <div>
            {sectionTitle('Rechte & Einstellungen')}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {user.is_admin && <span style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '20px', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>Admin</span>}
              {user.maya_ki_enabled && <span style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '20px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.1)', color: 'var(--accent)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)' }}>Maya KI</span>}
              {user.max_events_override != null && <span style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '20px', backgroundColor: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)' }}>Max. Ereignisse: {user.max_events_override}</span>}
              {user.chat_messages_limit != null && <span style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '20px', backgroundColor: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)' }}>Chat-Limit: {user.chat_messages_limit}</span>}
              {!user.is_admin && !user.maya_ki_enabled && user.max_events_override == null && user.chat_messages_limit == null && (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontStyle: 'italic' }}>Keine besonderen Rechte</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

async function apiCall(path, method = 'GET', body = null) {
  const { data: { session } } = await supabase.auth.getSession()
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: body ? JSON.stringify(body) : null,
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Fehler')
  }
  return res.json()
}

function Badge({ active }) {
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: '20px',
      fontSize: '0.72rem',
      fontWeight: 600,
      backgroundColor: active ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
      color: active ? '#22c55e' : '#ef4444',
    }}>
      {active ? 'Aktiv' : 'Inaktiv'}
    </span>
  )
}

function ConfirmModal({ message, confirmLabel = 'Bestätigen', danger = false, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }}>
      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', maxWidth: '420px', width: '100%' }}>
        <p style={{ color: 'var(--text-1)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '28px' }}>{message}</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={onCancel}
            style={{ flex: 1, padding: '12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem' }}
          >
            Abbrechen
          </button>
          <button
            onClick={onConfirm}
            style={{
              flex: 1, padding: '12px', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600,
              backgroundColor: danger ? 'rgba(239,68,68,0.15)' : 'rgba(var(--accent-rgb,184,151,90),0.15)',
              border: danger ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(var(--accent-rgb,184,151,90),0.4)',
              color: danger ? '#ef4444' : 'var(--accent)',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function InputModal({ label, onConfirm, onCancel }) {
  const [value, setValue] = useState('')
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }}>
      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', maxWidth: '420px', width: '100%' }}>
        <p style={{ color: 'var(--text-1)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '16px' }}>{label}</p>
        <input
          autoFocus
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && value.trim()) onConfirm(value.trim()); if (e.key === 'Escape') onCancel() }}
          style={{ width: '100%', padding: '10px 12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-1)', fontSize: '0.9rem', marginBottom: '20px', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem' }}>
            Abbrechen
          </button>
          <button
            onClick={() => value.trim() && onConfirm(value.trim())}
            style={{ flex: 1, padding: '12px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.15)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.4)', color: 'var(--accent)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600 }}
          >
            Speichern
          </button>
        </div>
      </div>
    </div>
  )
}

function PasswordModal({ onConfirm, onCancel, loading }) {
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState('')
  function handleSubmit() {
    if (pw.length < 8) { setErr('Mindestens 8 Zeichen.'); return }
    if (pw !== confirm) { setErr('Passwörter stimmen nicht überein.'); return }
    onConfirm(pw)
  }
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }}>
      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', maxWidth: '420px', width: '100%' }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '20px' }}>Passwort setzen</div>
        {[{ label: 'Neues Passwort', val: pw, set: setPw }, { label: 'Passwort bestätigen', val: confirm, set: setConfirm }].map(({ label, val, set }) => (
          <div key={label} style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginBottom: '6px' }}>{label}</div>
            <input
              type="password"
              value={val}
              onChange={e => { set(e.target.value); setErr('') }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={{ width: '100%', padding: '10px 12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-1)', fontSize: '0.9rem', boxSizing: 'border-box' }}
            />
          </div>
        ))}
        {err && <p style={{ fontSize: '0.82rem', color: '#ef4444', marginBottom: '12px' }}>{err}</p>}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem' }}>
            Abbrechen
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{ flex: 1, padding: '12px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.15)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.4)', color: 'var(--accent)', cursor: loading ? 'not-allowed' : 'pointer', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600, opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Wird gespeichert…' : 'Speichern'}
          </button>
        </div>
      </div>
    </div>
  )
}

function CreateUserModal({ onConfirm, onCancel, loading }) {
  const [form, setForm] = useState({ email: '', name: '', birth_date: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const valid = form.email.includes('@')
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' }}>
      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', maxWidth: '460px', width: '100%' }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '20px' }}>Nutzer anlegen</div>
        {[
          { key: 'email', label: 'E-Mail', type: 'email', required: true, placeholder: 'name@beispiel.de' },
          { key: 'name', label: 'Name (optional)', type: 'text', placeholder: 'Vorname Nachname' },
          { key: 'birth_date', label: 'Geburtsdatum (optional)', type: 'date', placeholder: '' },
        ].map(({ key, label, type, required, placeholder }) => (
          <div key={key} style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginBottom: '6px' }}>{label}</div>
            <input
              autoFocus={key === 'email'}
              type={type}
              value={form[key]}
              onChange={e => set(key, e.target.value)}
              placeholder={placeholder}
              style={{ width: '100%', padding: '10px 12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-1)', fontSize: '0.9rem', boxSizing: 'border-box' }}
            />
          </div>
        ))}
        <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginBottom: '24px', lineHeight: 1.6 }}>
          Der Nutzer erhält automatisch eine E-Mail zum Festlegen seines Passworts.
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '12px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.88rem' }}>
            Abbrechen
          </button>
          <button
            onClick={() => valid && onConfirm(form)}
            disabled={!valid || loading}
            style={{ flex: 1, padding: '12px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.15)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.4)', color: 'var(--accent)', cursor: valid && !loading ? 'pointer' : 'not-allowed', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600, opacity: !valid || loading ? 0.5 : 1 }}
          >
            {loading ? 'Wird angelegt…' : 'Anlegen'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Admin() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [tab, setTab] = useState('users') // 'users' | 'az' | 'trash' | 'backup'
  const [profilePopup, setProfilePopup] = useState(null)
  const [users, setUsers] = useState([])
  const [trashedUsers, setTrashedUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null) // { type: 'confirm'|'input', ... }
  const [backupLoading, setBackupLoading] = useState(false)
  const [restoreLoading, setRestoreLoading] = useState(false)
  const [restoreResult, setRestoreResult] = useState(null)
  const [createModal, setCreateModal] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [sendingMailFor, setSendingMailFor] = useState(null)
  const [pwModal, setPwModal] = useState(null) // userId
  const [pwModalLoading, setPwModalLoading] = useState(false)

  useEffect(() => {
    if (profile && !profile.is_admin) navigate('/')
  }, [profile])

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [activeData, trashData] = await Promise.all([
        apiCall('/users'),
        apiCall('/users/trash'),
      ])
      setUsers(activeData)
      setTrashedUsers(trashData)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function showConfirm(message, onConfirm, { danger = false, confirmLabel = 'Bestätigen' } = {}) {
    setModal({ type: 'confirm', message, onConfirm, danger, confirmLabel })
  }

  function showInput(label, onConfirm) {
    setModal({ type: 'input', label, onConfirm })
  }

  function closeModal() { setModal(null) }

  async function setPlan(userId, plan) {
    try {
      const updated = await apiCall(`/users/${userId}/plan`, 'PATCH', { plan })
      setMsg(`Tarif auf ${plan === 'annual' ? 'Jahrestarif' : 'Monatstarif'} gesetzt.`)
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(u => ({ ...u, subscription_plan: plan }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function toggleMembership(userId, active) {
    try {
      await apiCall(`/users/${userId}/membership`, 'PATCH', { active, months: active ? 1 : null })
      setMsg(active ? 'Mitgliedschaft aktiviert.' : 'Mitgliedschaft deaktiviert.')
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(u => ({ ...u, membership_active: active }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function toggleAnalysis(userId, type, grant) {
    try {
      const updated = await apiCall(`/users/${userId}/analyses`, 'PATCH', { type, grant })
      setMsg(`${type} ${grant ? 'freigeschaltet' : 'entfernt'}.`)
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(updated)
    } catch (e) {
      setError(e.message)
    }
  }

  async function toggleAdmin(userId, is_admin) {
    showConfirm(
      `Admin-Status ${is_admin ? 'vergeben' : 'entziehen'}?`,
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${userId}/admin`, 'PATCH', { is_admin })
          setMsg('Admin-Status geändert.')
          await loadAll()
        } catch (e) {
          setError(e.message)
        }
      },
      { confirmLabel: is_admin ? 'Vergeben' : 'Entziehen' }
    )
  }

  async function setMaxEvents(userId, value) {
    try {
      await apiCall(`/users/${userId}/max-events`, 'PATCH', { max_events_override: value === '' ? null : Number(value) })
      setMsg('Max. Ereignisse gesetzt.')
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(u => ({ ...u, max_events_override: value === '' ? null : Number(value) }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function setChatLimit(userId, value) {
    try {
      await apiCall(`/users/${userId}/chat-limit`, 'PATCH', { chat_messages_limit: value === '' ? null : Number(value) })
      setMsg('Chat-Limit gesetzt.')
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(u => ({ ...u, chat_messages_limit: value === '' ? null : Number(value) }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function toggleMayaKI(userId, enabled) {
    try {
      await apiCall(`/users/${userId}/maya-ki`, 'PATCH', { maya_ki_enabled: enabled })
      setMsg(enabled ? 'MAYA KI freigeschaltet.' : 'MAYA KI gesperrt.')
      await loadAll()
      if (selectedUser?.id === userId) setSelectedUser(u => ({ ...u, maya_ki_enabled: enabled }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function confirmEmail(userId) {
    try {
      await apiCall(`/users/${userId}/confirm-email`, 'POST')
      setMsg('E-Mail bestätigt. Nutzer kann sich jetzt anmelden.')
      await loadAll()
    } catch (e) {
      setError(e.message)
    }
  }

  function changeEmail(userId) {
    showInput('Neue E-Mail-Adresse:', async (newEmail) => {
      closeModal()
      try {
        await apiCall(`/users/${userId}/email`, 'PATCH', { email: newEmail })
        setMsg('E-Mail geändert.')
        await loadAll()
      } catch (e) {
        setError(e.message)
      }
    })
  }

  function setDefaultPassword(userId) {
    showConfirm(
      'Passwort auf "#Sonne2026!#" setzen? Der User wird beim nächsten Login aufgefordert, ein neues Passwort anzulegen.',
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${userId}/set-default-password`, 'POST')
          setMsg('Passwort wurde zurückgesetzt. Der User wird beim nächsten Login aufgefordert, ein neues Passwort anzulegen.')
          setUsers(prev => prev.map(u => u.id === userId ? { ...u, must_change_password: true } : u))
          if (selectedUser?.id === userId) setSelectedUser(prev => ({ ...prev, must_change_password: true }))
        } catch (e) {
          setError(e.message)
        }
      }
    )
  }

  function resetPassword(userId) {
    showConfirm(
      'Passwort-Reset-Link an den Nutzer senden?',
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${userId}/reset-password`, 'POST')
          setMsg('Reset-Link wurde gesendet.')
        } catch (e) {
          setError(e.message)
        }
      },
      { confirmLabel: 'Link senden' }
    )
  }

  function softDeleteUser(u) {
    showConfirm(
      `Nutzer "${u.name || u.id.slice(0, 8)}" in den Papierkorb verschieben? Der Zugang wird gesperrt, die Daten bleiben erhalten.`,
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${u.id}`, 'DELETE')
          setMsg('Nutzer in den Papierkorb verschoben.')
          setSelectedUser(null)
          await loadAll()
        } catch (e) {
          setError(e.message)
        }
      },
      { danger: true, confirmLabel: 'In Papierkorb' }
    )
  }

  async function restoreUser(u) {
    showConfirm(
      `Nutzer "${u.name || u.id.slice(0, 8)}" wiederherstellen? Der Zugang wird wieder aktiviert.`,
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${u.id}/restore`, 'POST')
          setMsg('Nutzer wiederhergestellt.')
          await loadAll()
        } catch (e) {
          setError(e.message)
        }
      },
      { confirmLabel: 'Wiederherstellen' }
    )
  }

  function permanentDeleteUser(u) {
    showConfirm(
      `Nutzer "${u.name || u.id.slice(0, 8)}" endgültig löschen? Alle Daten werden unwiderruflich entfernt.`,
      async () => {
        closeModal()
        try {
          await apiCall(`/users/${u.id}/permanent`, 'DELETE')
          setMsg('Nutzer endgültig gelöscht.')
          await loadAll()
        } catch (e) {
          setError(e.message)
        }
      },
      { danger: true, confirmLabel: 'Endgültig löschen' }
    )
  }

  async function createUser(form) {
    setCreateLoading(true)
    try {
      const result = await apiCall('/users', 'POST', form)
      if (result.partial) {
        setError(`Nutzer angelegt. Die Zugangs-Mail wurde gesendet, aber: ${result.warning} — Bitte nutze "Zugangs-Mail erneut senden" falls nötig.`)
      } else {
        setMsg(`Nutzer ${form.email} wurde angelegt. Die Einladungsmail wurde angefordert.`)
      }
      setCreateModal(false)
      await loadAll()
    } catch (e) {
      setError(e.message)
    } finally {
      setCreateLoading(false)
    }
  }

  async function setCustomPassword(userId, password) {
    setPwModalLoading(true)
    try {
      await apiCall(`/users/${userId}/set-password`, 'POST', { password })
      setMsg('Passwort wurde gesetzt.')
      setPwModal(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setPwModalLoading(false)
    }
  }

  async function sendAccessMail(userId) {
    setSendingMailFor(userId)
    setError('')
    try {
      const result = await apiCall(`/users/${userId}/reset-password`, 'POST')
      setMsg(`Zugangs-Mail an ${result.email} wurde angefordert.`)
    } catch (e) {
      setError(e.message)
    } finally {
      setSendingMailFor(null)
    }
  }

  async function downloadBackup() {
    setBackupLoading(true)
    setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/backup', {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Backup fehlgeschlagen')
      }
      const blob = await res.blob()
      const disposition = res.headers.get('Content-Disposition') || ''
      const match = disposition.match(/filename="([^"]+)"/)
      const filename = match ? match[1] : `backup_${Date.now()}.json`
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      setMsg(`Backup heruntergeladen: ${filename}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBackupLoading(false)
    }
  }

  function handleRestoreFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const backup = JSON.parse(ev.target.result)
        if (!backup?.tables?.profiles) {
          setError('Ungültiges Backup-Format. Die Datei muss "tables.profiles" enthalten.')
          return
        }
        showConfirm(
          `Backup vom ${backup.created_at ? new Date(backup.created_at).toLocaleString('de-DE') : 'unbekannt'} einspielen? ${backup.stats?.profiles || 0} Profile, ${backup.stats?.analyses || 0} Analysen. Bestehende Daten werden überschrieben.`,
          async () => {
            closeModal()
            setRestoreLoading(true)
            setRestoreResult(null)
            try {
              const result = await apiCall('/restore', 'POST', { backup, confirm: true })
              setRestoreResult(result)
              setMsg(`Restore abgeschlossen: ${result.restored} Profile wiederhergestellt.`)
              if (result.errors?.length > 0) {
                setError(`${result.errors.length} Fehler beim Restore aufgetreten.`)
              }
            } catch (err) {
              setError(err.message)
            } finally {
              setRestoreLoading(false)
            }
          },
          { confirmLabel: 'Restore starten', danger: true }
        )
      } catch {
        setError('Datei konnte nicht gelesen werden.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
      Laden…
    </div>
  )

  return (
    <>
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-deep)', color: 'var(--text-1)', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '24px 16px 100px' : '40px 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.18em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Admin
          </div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 300, color: 'var(--text-1)' }}>Nutzer & Mitgliedschaften</h1>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
          {[
            { key: 'users', label: `Nutzer (${users.length})` },
            { key: 'az', label: 'A–Z' },
            { key: 'trash', label: `Papierkorb (${trashedUsers.length})` },
            { key: 'backup', label: 'Backup' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setSelectedUser(null) }}
              style={{
                padding: '10px 20px',
                background: 'none',
                border: 'none',
                borderBottom: tab === t.key ? '2px solid var(--accent)' : '2px solid transparent',
                color: tab === t.key ? 'var(--accent)' : 'var(--text-2)',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: tab === t.key ? 600 : 400,
                marginBottom: '-1px',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {msg && (
          <div style={{ backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.1)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px', fontSize: '0.88rem', color: 'var(--accent)', cursor: 'pointer' }}
            onClick={() => setMsg('')}>
            {msg}
          </div>
        )}
        {error && (
          <div style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px', fontSize: '0.88rem', color: '#ef4444', cursor: 'pointer' }}
            onClick={() => setError('')}>
            {error}
          </div>
        )}

        {/* Nutzer-Tab */}
        {tab === 'users' && (
          <div style={{ display: 'grid', gridTemplateColumns: selectedUser && !isMobile ? '1fr 400px' : '1fr', gap: '24px' }}>

            <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-1)' }}>{users.length} aktive Nutzer</span>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button onClick={loadAll} style={{ background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', fontSize: '0.8rem' }}>
                    Aktualisieren
                  </button>
                  <button onClick={() => setCreateModal(true)} style={{ padding: '6px 14px', backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.12)', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.35)', color: 'var(--accent)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    + Nutzer anlegen
                  </button>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: isMobile ? 'unset' : '600px', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Name</th>
                    {!isMobile && <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>E-Mail</th>}
                    {!isMobile && <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Abo-Status</th>}
                    {!isMobile && <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Analysen</th>}
                    {!isMobile && <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Registriert</th>}
                    <th style={{ padding: '10px 16px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: selectedUser?.id === u.id ? 'rgba(var(--accent-rgb,184,151,90),0.05)' : 'transparent' }}>
                      <td style={{ padding: '12px 16px', color: 'var(--text-1)' }}>
                        {u.name || '—'}
                        {u.is_admin && <span style={{ marginLeft: '6px', fontSize: '0.68rem', color: 'var(--accent)' }}>ADMIN</span>}
                      </td>
                      {!isMobile && <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: '0.82rem', fontFamily: 'monospace' }}>{u.email || '—'}</td>}
                      {!isMobile && <td style={{ padding: '12px 16px' }}><SubscriptionBadge user={u} /></td>}
                      {!isMobile && <td style={{ padding: '12px 16px', color: 'var(--text-2)' }}>{(u.purchased_analyses?.filter(k => k !== 'compatibility') || []).length}</td>}
                      {!isMobile && <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: '0.8rem' }}>{new Date(u.created_at).toLocaleDateString('de-DE')}</td>}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => setProfilePopup(u)}
                            style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', padding: '4px 10px', fontSize: '0.75rem', borderRadius: '2px', whiteSpace: 'nowrap' }}
                          >
                            Profil
                          </button>
                          <button
                            onClick={() => setSelectedUser(selectedUser?.id === u.id ? null : u)}
                            style={{ background: 'none', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)', color: 'var(--accent)', cursor: 'pointer', padding: '4px 10px', fontSize: '0.75rem', borderRadius: '2px', whiteSpace: 'nowrap' }}
                          >
                            {selectedUser?.id === u.id ? 'Schließen' : 'Bearbeiten'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>

            {/* Detail-Panel */}
            {selectedUser && (
              <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', padding: '24px' }}>
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 400, color: 'var(--text-1)', marginBottom: '4px' }}>{selectedUser.name || '—'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: '8px' }}>{selectedUser.birth_date || 'Kein Geburtsdatum'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-1)', fontFamily: 'monospace' }}>
                      {selectedUser.email || '—'}
                    </span>
                    <button
                      onClick={() => changeEmail(selectedUser.id)}
                      style={{ background: 'none', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.73rem', padding: '2px 8px', borderRadius: '2px' }}
                    >
                      ändern
                    </button>
                    <button
                      onClick={() => confirmEmail(selectedUser.id)}
                      style={{ background: 'none', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e', cursor: 'pointer', fontSize: '0.73rem', padding: '2px 8px', borderRadius: '2px' }}
                    >
                      ✓ bestätigen
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: '12px' }}>
                    Mitgliedschaft
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <button
                      onClick={() => toggleMembership(selectedUser.id, true)}
                      style={{ flex: 1, padding: '10px', backgroundColor: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', fontWeight: selectedUser.membership_active ? 600 : 400 }}
                    >
                      Aktivieren
                    </button>
                    <button
                      onClick={() => toggleMembership(selectedUser.id, false)}
                      style={{ flex: 1, padding: '10px', backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', fontWeight: !selectedUser.membership_active ? 600 : 400 }}
                    >
                      Deaktivieren
                    </button>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', marginBottom: '6px' }}>Tarif</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => setPlan(selectedUser.id, 'monthly')}
                      style={{ flex: 1, padding: '9px', backgroundColor: selectedUser.subscription_plan === 'monthly' ? 'rgba(var(--accent-rgb,184,151,90),0.2)' : 'var(--bg-deep)', border: selectedUser.subscription_plan === 'monthly' ? '1px solid rgba(var(--accent-rgb,184,151,90),0.6)' : '1px solid var(--border)', color: selectedUser.subscription_plan === 'monthly' ? 'var(--accent)' : 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', fontWeight: selectedUser.subscription_plan === 'monthly' ? 600 : 400 }}
                    >
                      Monatstarif
                    </button>
                    <button
                      onClick={() => setPlan(selectedUser.id, 'annual')}
                      style={{ flex: 1, padding: '9px', backgroundColor: selectedUser.subscription_plan === 'annual' ? 'rgba(var(--accent-rgb,184,151,90),0.2)' : 'var(--bg-deep)', border: selectedUser.subscription_plan === 'annual' ? '1px solid rgba(var(--accent-rgb,184,151,90),0.6)' : '1px solid var(--border)', color: selectedUser.subscription_plan === 'annual' ? 'var(--accent)' : 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', fontWeight: selectedUser.subscription_plan === 'annual' ? 600 : 400 }}
                    >
                      Jahrestarif
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: '12px' }}>
                    Zusatzanalysen
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    {ANALYSIS_TYPES.map(({ key, label }) => {
                      const has = selectedUser.purchased_analyses?.includes(key)
                      return (
                        <button
                          key={key}
                          onClick={() => toggleAnalysis(selectedUser.id, key, !has)}
                          style={{
                            padding: '8px 10px',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            borderRadius: '2px',
                            textAlign: 'left',
                            backgroundColor: has ? 'rgba(var(--accent-rgb,184,151,90),0.1)' : 'var(--bg-deep)',
                            border: has ? '1px solid rgba(var(--accent-rgb,184,151,90),0.4)' : '1px solid var(--border)',
                            color: has ? 'var(--accent)' : 'var(--text-2)',
                          }}
                        >
                          {has ? '✓ ' : '+ '}{label}
                        </button>
                      )
                    })}
                  </div>

                  <div style={{ marginTop: '12px', padding: '12px', backgroundColor: 'var(--bg-deep)', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', marginBottom: '8px' }}>Max. Ereignisse (Override)</div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        placeholder="Auto"
                        defaultValue={selectedUser.max_events_override ?? ''}
                        onBlur={e => setMaxEvents(selectedUser.id, e.target.value)}
                        style={{ flex: 1, padding: '7px 10px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-1)', fontSize: '0.82rem' }}
                      />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-2)' }}>leer = Auto</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '8px', padding: '12px', backgroundColor: 'var(--bg-deep)', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', marginBottom: '8px' }}>Chat-Nachrichten-Limit</div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="number"
                        min="1"
                        max="9999"
                        placeholder="Unbegrenzt"
                        defaultValue={selectedUser.chat_messages_limit ?? ''}
                        onBlur={e => setChatLimit(selectedUser.id, e.target.value)}
                        style={{ flex: 1, padding: '7px 10px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-1)', fontSize: '0.82rem' }}
                      />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-2)' }}>leer = unbegrenzt</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: '12px' }}>
                    Konto
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    <button
                      onClick={() => changeEmail(selectedUser.id)}
                      style={{ padding: '10px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left' }}
                    >
                      E-Mail ändern…
                    </button>
                    <button
                      onClick={() => setPwModal(selectedUser.id)}
                      style={{ padding: '10px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: 'var(--text-1)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left' }}
                    >
                      Passwort manuell setzen…
                    </button>
                    <button
                      onClick={() => sendAccessMail(selectedUser.id)}
                      disabled={sendingMailFor === selectedUser.id}
                      style={{ padding: '10px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: sendingMailFor === selectedUser.id ? 'var(--text-2)' : 'var(--text-1)', cursor: sendingMailFor === selectedUser.id ? 'not-allowed' : 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left', opacity: sendingMailFor === selectedUser.id ? 0.6 : 1 }}
                    >
                      {sendingMailFor === selectedUser.id ? 'Wird gesendet …' : 'Zugangs-Mail erneut senden'}
                    </button>
                    <button
                      onClick={() => setDefaultPassword(selectedUser.id)}
                      style={{ padding: '10px', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left' }}
                    >
                      Passwort auf Standardwert setzen: #Sonne2026!#
                    </button>
                    <button
                      onClick={() => softDeleteUser(selectedUser)}
                      style={{ padding: '10px', backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left' }}
                    >
                      In Papierkorb verschieben
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: '12px' }}>
                    Rechte
                  </div>
                  <button
                    onClick={() => toggleMayaKI(selectedUser.id, !selectedUser.maya_ki_enabled)}
                    style={{
                      width: '100%', padding: '10px', marginBottom: '8px',
                      backgroundColor: selectedUser.maya_ki_enabled ? 'rgba(184,151,90,0.15)' : 'var(--bg-deep)',
                      border: selectedUser.maya_ki_enabled ? '1px solid rgba(184,151,90,0.6)' : '1px solid var(--border)',
                      color: selectedUser.maya_ki_enabled ? 'var(--accent)' : 'var(--text-2)',
                      cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem', textAlign: 'left',
                    }}
                  >
                    {selectedUser.maya_ki_enabled ? '✦ MAYA KI aktiv — sperren' : '✦ MAYA KI freischalten'}
                  </button>
                  <button
                    onClick={() => toggleAdmin(selectedUser.id, !selectedUser.is_admin)}
                    style={{ width: '100%', padding: '10px', backgroundColor: 'var(--bg-deep)', border: '1px solid var(--border)', color: selectedUser.is_admin ? '#ef4444' : 'var(--text-2)', cursor: 'pointer', borderRadius: '2px', fontSize: '0.82rem' }}
                  >
                    {selectedUser.is_admin ? 'Admin-Rechte entziehen' : 'Admin-Rechte vergeben'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* A-Z Tab */}
        {tab === 'az' && (() => {
          const sorted = [...users].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'de'))
          const groups = {}
          sorted.forEach(u => {
            const letter = (u.name || '?').charAt(0).toUpperCase()
            if (!groups[letter]) groups[letter] = []
            groups[letter].push(u)
          })
          return (
            <div>
              {Object.keys(groups).sort().map(letter => (
                <div key={letter} style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--accent)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', marginBottom: '10px', letterSpacing: '0.08em' }}>
                    {letter}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                    {groups[letter].map(u => (
                      <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', backgroundColor: 'var(--bg-card)', borderRadius: '2px', border: '1px solid var(--border)' }}>
                        <div style={{ flex: 1, fontSize: '0.88rem', color: 'var(--text-1)' }}>
                          {u.name || '—'}
                          {u.is_admin && <span style={{ marginLeft: '8px', fontSize: '0.65rem', color: 'var(--accent)' }}>ADMIN</span>}
                        </div>
                        <SubscriptionBadge user={u} />
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', minWidth: '90px', textAlign: 'right' }}>
                          {new Date(u.created_at).toLocaleDateString('de-DE')}
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => setProfilePopup(u)}
                            style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', padding: '4px 10px', fontSize: '0.75rem', borderRadius: '2px' }}
                          >
                            Profil
                          </button>
                          <button
                            onClick={() => { setTab('users'); setSelectedUser(u) }}
                            style={{ background: 'none', border: '1px solid rgba(var(--accent-rgb,184,151,90),0.3)', color: 'var(--accent)', cursor: 'pointer', padding: '4px 10px', fontSize: '0.75rem', borderRadius: '2px' }}
                          >
                            Bearbeiten
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        })()}

        {/* Papierkorb-Tab */}
        {tab === 'trash' && (
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>
                Gelöschte Nutzer können wiederhergestellt oder endgültig entfernt werden.
              </span>
            </div>
            {trashedUsers.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-2)', fontSize: '0.88rem' }}>
                Der Papierkorb ist leer.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Name', 'ID', 'Registriert', 'Gelöscht am', ''].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {trashedUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 16px', color: 'var(--text-1)' }}>{u.name || '—'}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: '0.82rem' }}>{u.id.slice(0, 8)}…</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: '0.8rem' }}>
                        {new Date(u.created_at).toLocaleDateString('de-DE')}
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: '0.8rem' }}>
                        {new Date(u.deleted_at).toLocaleDateString('de-DE')}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => restoreUser(u)}
                            style={{ background: 'none', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e', cursor: 'pointer', padding: '5px 14px', fontSize: '0.78rem', borderRadius: '2px' }}
                          >
                            Wiederherstellen
                          </button>
                          <button
                            onClick={() => permanentDeleteUser(u)}
                            style={{ background: 'none', border: '1px solid rgba(239,68,68,0.4)', color: '#ef4444', cursor: 'pointer', padding: '5px 14px', fontSize: '0.78rem', borderRadius: '2px' }}
                          >
                            Endgültig löschen
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'backup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Backup erstellen */}
            <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', padding: '28px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '8px' }}>Backup erstellen</div>
              <p style={{ color: 'var(--text-2)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '20px', marginTop: 0 }}>
                Exportiert alle Nutzerdaten, Analysen, Ereignisse und Chats als JSON-Datei. Die Datei enthält eine Versionsnummer und Zeitstempel.
              </p>
              <button
                onClick={downloadBackup}
                disabled={backupLoading}
                style={{
                  padding: '12px 28px', cursor: backupLoading ? 'wait' : 'pointer',
                  backgroundColor: 'rgba(var(--accent-rgb,184,151,90),0.1)',
                  border: '1px solid rgba(var(--accent-rgb,184,151,90),0.4)',
                  color: 'var(--accent)', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600,
                  opacity: backupLoading ? 0.6 : 1,
                }}
              >
                {backupLoading ? 'Backup wird erstellt...' : 'Backup herunterladen'}
              </button>
            </div>

            {/* Backup einspielen */}
            <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border)', padding: '28px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', color: '#ef4444', textTransform: 'uppercase', marginBottom: '8px' }}>Backup einspielen</div>
              <p style={{ color: 'var(--text-2)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '8px', marginTop: 0 }}>
                Spielt eine Backup-Datei ein. Bestehende Profildaten werden durch die Backup-Daten überschrieben.
              </p>
              <p style={{ color: '#ef4444', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: '20px', marginTop: 0 }}>
                Achtung: Diese Aktion kann nicht rückgängig gemacht werden. Vorher ein aktuelles Backup erstellen.
              </p>
              <label style={{
                display: 'inline-block', padding: '12px 28px',
                cursor: restoreLoading ? 'wait' : 'pointer',
                backgroundColor: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.35)',
                color: '#ef4444', borderRadius: '2px', fontSize: '0.88rem', fontWeight: 600,
                opacity: restoreLoading ? 0.6 : 1,
              }}>
                {restoreLoading ? 'Restore läuft...' : 'Backup-Datei auswählen'}
                <input
                  type="file"
                  accept=".json"
                  onChange={handleRestoreFile}
                  disabled={restoreLoading}
                  style={{ display: 'none' }}
                />
              </label>

              {restoreResult && (
                <div style={{ marginTop: '20px', padding: '16px', backgroundColor: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '2px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#22c55e', fontWeight: 600, marginBottom: '6px' }}>Restore abgeschlossen</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>Profile wiederhergestellt: {restoreResult.restored}</div>
                  {restoreResult.errors?.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ fontSize: '0.8rem', color: '#ef4444', marginBottom: '4px' }}>{restoreResult.errors.length} Fehler:</div>
                      {restoreResult.errors.slice(0, 5).map((e, i) => (
                        <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{e.id?.slice(0, 8)}: {e.error}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>

    {profilePopup && <ProfilePopup user={profilePopup} onClose={() => setProfilePopup(null)} />}

    {modal?.type === 'confirm' && (
      <ConfirmModal
        message={modal.message}
        confirmLabel={modal.confirmLabel}
        danger={modal.danger}
        onConfirm={modal.onConfirm}
        onCancel={closeModal}
      />
    )}
    {modal?.type === 'input' && (
      <InputModal
        label={modal.label}
        onConfirm={modal.onConfirm}
        onCancel={closeModal}
      />
    )}
    {createModal && (
      <CreateUserModal
        loading={createLoading}
        onConfirm={createUser}
        onCancel={() => setCreateModal(false)}
      />
    )}
    {pwModal && (
      <PasswordModal
        loading={pwModalLoading}
        onConfirm={(pw) => setCustomPassword(pwModal, pw)}
        onCancel={() => setPwModal(null)}
      />
    )}
    </>
  )
}
