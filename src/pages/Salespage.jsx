import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useIsMobile } from '../hooks/useIsMobile.js'

const CREAM = '#F4EFE6'
const SAND = '#E8E0D0'
const DEEP = '#1A1410'
const WARM = '#2C1F14'
const COPPER = '#A0522D'
const COPPER_LIGHT = '#C4784A'
const TEXT = '#2A2018'
const TEXT_MID = '#5A4E42'
const TEXT_LIGHT = '#8C7E72'

function Tag({ children, dark = false }) {
  return (
    <span style={{
      display: 'inline-block',
      fontSize: '0.68rem',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.2em',
      color: dark ? COPPER_LIGHT : COPPER,
      border: `1px solid ${dark ? 'rgba(196,120,74,0.4)' : 'rgba(160,82,45,0.3)'}`,
      padding: '6px 14px',
      borderRadius: '2px',
      marginBottom: '32px',
    }}>
      {children}
    </span>
  )
}

function Hero({ children }) {
  return (
    <h1 style={{
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 400,
      fontStyle: 'italic',
      fontSize: 'clamp(2.4rem, 5.5vw, 4.2rem)',
      lineHeight: 1.15,
      color: TEXT,
      margin: '0 0 28px',
    }}>
      {children}
    </h1>
  )
}

function H2({ children, dark = false }) {
  return (
    <h2 style={{
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 400,
      fontSize: 'clamp(1.9rem, 4vw, 3rem)',
      lineHeight: 1.2,
      color: dark ? '#F4EFE6' : TEXT,
      margin: '0 0 32px',
    }}>
      {children}
    </h2>
  )
}

function P({ children, dark = false, small = false }) {
  return (
    <p style={{
      fontFamily: 'Inter, sans-serif',
      fontSize: small ? '0.88rem' : '1rem',
      fontWeight: 300,
      lineHeight: 1.85,
      color: dark ? 'rgba(244,239,230,0.9)' : TEXT_MID,
      margin: '0 0 18px',
    }}>
      {children}
    </p>
  )
}

function PillButton({ to, onClick, children, variant = 'dark' }) {
  const styles = {
    dark: { bg: DEEP, color: CREAM, border: 'none' },
    outline: { bg: 'transparent', color: CREAM, border: `1px solid rgba(244,239,230,0.4)` },
    copper: { bg: COPPER, color: '#FFF8F2', border: 'none' },
  }
  const s = styles[variant]
  const shared = {
    display: 'inline-block',
    backgroundColor: s.bg,
    color: s.color,
    border: s.border,
    padding: '14px 32px',
    borderRadius: '40px',
    fontSize: '0.82rem',
    fontWeight: 500,
    letterSpacing: '0.06em',
    textDecoration: 'none',
    transition: 'opacity 0.2s',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
  }
  if (onClick) {
    return <button onClick={onClick} style={shared}>{children}</button>
  }
  return <Link to={to} style={shared}>{children}</Link>
}

function Line({ dark = false }) {
  return <div style={{ height: '1px', backgroundColor: dark ? 'rgba(244,239,230,0.12)' : 'rgba(42,32,24,0.1)', margin: '0' }} />
}

function FeatureRow({ num, title, text, dark = false }) {
  return (
    <>
      <Line dark={dark} />
      <div style={{
        display: 'grid',
        gridTemplateColumns: '56px 1fr',
        gap: '24px',
        padding: '28px 0',
        alignItems: 'start',
      }}>
        <div style={{
          fontFamily: '"Playfair Display", serif',
          fontStyle: 'italic',
          fontSize: '1.4rem',
          color: dark ? 'rgba(196,120,74,0.5)' : 'rgba(160,82,45,0.4)',
          paddingTop: '2px',
        }}>
          {num}
        </div>
        <div>
          {title && (
            <div style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.78rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              color: dark ? COPPER_LIGHT : COPPER,
              marginBottom: '6px',
            }}>
              {title}
            </div>
          )}
          <p style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '1rem',
            fontWeight: 300,
            lineHeight: 1.8,
            color: dark ? 'rgba(244,239,230,0.9)' : TEXT_MID,
            margin: 0,
          }}>
            {text}
          </p>
        </div>
      </div>
    </>
  )
}

function BlockQuote({ children }) {
  return (
    <div style={{
      borderLeft: `3px solid ${COPPER}`,
      paddingLeft: '32px',
      margin: '0',
    }}>
      <p style={{
        fontFamily: '"Playfair Display", serif',
        fontStyle: 'italic',
        fontSize: 'clamp(1.3rem, 3vw, 1.9rem)',
        fontWeight: 400,
        lineHeight: 1.5,
        color: TEXT,
        margin: 0,
      }}>
        {children}
      </p>
    </div>
  )
}

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Line />
      <div
        onClick={() => setOpen(!open)}
        style={{ padding: '22px 0', cursor: 'pointer' }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '24px',
        }}>
          <span style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.96rem',
            fontWeight: 400,
            color: TEXT,
            lineHeight: 1.5,
          }}>
            {question}
          </span>
          <span style={{
            color: COPPER,
            fontSize: '1.2rem',
            flexShrink: 0,
            transform: open ? 'rotate(45deg)' : 'rotate(0)',
            transition: 'transform 0.2s',
            display: 'inline-block',
          }}>
            +
          </span>
        </div>
        {open && (
          <p style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.92rem',
            fontWeight: 300,
            lineHeight: 1.85,
            color: TEXT_MID,
            margin: '16px 0 0',
            maxWidth: '640px',
          }}>
            {answer}
          </p>
        )}
      </div>
    </>
  )
}

function DailyEnergyDemo({ m }) {
  const [phase, setPhase] = useState('idle')
  const [data, setData] = useState(null)
  const [errMsg, setErrMsg] = useState('')

  async function load() {
    setPhase('loading')
    try {
      const r = await fetch('/api/public/daily', { headers: { Accept: 'application/json' } })
      if (!r.ok) {
        const e = await r.json().catch(() => ({}))
        throw new Error(e.error || `Fehler ${r.status}`)
      }
      setData(await r.json())
      setPhase('ready')
    } catch (e) {
      setErrMsg(e.message || 'Die Tagesenergie konnte nicht geladen werden.')
      setPhase('error')
    }
  }

  function parseSections(text) {
    return text.split(/\n(?=##\s)/g).map(sec => {
      const lines = sec.trim().split('\n')
      return { heading: lines[0].replace(/^##\s*/, '').trim(), body: lines.slice(1).join('\n').trim() }
    }).filter(s => s.heading || s.body)
  }

  const wrap = { maxWidth: '800px', margin: '0 auto', padding: m ? '48px 20px' : '80px 40px' }

  return (
    <section style={{ backgroundColor: CREAM, borderTop: '1px solid rgba(42,32,24,0.08)', borderBottom: '1px solid rgba(42,32,24,0.08)' }}>
      <div style={wrap}>
        <Tag>Live-Vorschau</Tag>
        <H2>Welche Energie begleitet uns heute?</H2>
        <div style={{ maxWidth: '560px', marginBottom: '32px' }}>
          <P>Das ist die kollektive Tagesenergie nach dem Tzolkin-Kalender — täglich neu, für alle. Als Mitglied bekommst du deine persönliche Analyse auf Basis deines Geburtsdatums.</P>
        </div>

        {phase === 'idle' && (
          <PillButton onClick={load} variant="copper">Heutige Tagesenergie anzeigen</PillButton>
        )}

        {phase === 'loading' && (
          <p style={{ color: TEXT_LIGHT, fontSize: '0.88rem', fontStyle: 'italic' }}>Die Maya KI analysiert die heutige Energie&#8230;</p>
        )}

        {phase === 'error' && (
          <div>
            <p style={{ color: COPPER, fontSize: '0.88rem', marginBottom: '16px' }}>{errMsg}</p>
            <PillButton onClick={load} variant="dark">Erneut versuchen</PillButton>
          </div>
        )}

        {phase === 'ready' && data && (
          <div style={{ marginTop: '8px' }}>
            <div style={{ backgroundColor: DEEP, padding: m ? '20px' : '24px 28px', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ textAlign: 'center', borderRight: '1px solid rgba(244,239,230,0.12)', paddingRight: '20px', flexShrink: 0 }}>
                <div style={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '2rem', color: CREAM, lineHeight: 1 }}>{data.kin}</div>
                <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: COPPER_LIGHT, marginTop: '4px' }}>Kin</div>
              </div>
              <div>
                <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.05rem', color: CREAM, lineHeight: 1.3 }}>{data.kinLabel}</div>
                <div style={{ color: COPPER_LIGHT, fontSize: '0.78rem', marginTop: '6px' }}>{data.dateLabel}</div>
              </div>
            </div>

            {parseSections(data.content).map((sec, i) => {
              const isAff = /AFFIRMATION/i.test(sec.heading)
              return (
                <div key={i} style={{ padding: m ? '20px' : '24px 28px', borderTop: '1px solid rgba(42,32,24,0.08)', backgroundColor: i % 2 === 0 ? '#EDE7DB' : CREAM }}>
                  <div style={{ fontSize: '0.63rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: COPPER, marginBottom: '12px' }}>{sec.heading}</div>
                  {isAff ? (
                    <p style={{ fontStyle: 'italic', color: TEXT_MID, fontSize: '0.92rem', lineHeight: 1.72, margin: 0, borderLeft: `2px solid ${COPPER}`, paddingLeft: '16px' }}>
                      {sec.body.replace(/^\*+|\*+$/g, '').trim()}
                    </p>
                  ) : (
                    sec.body.split(/\n{2,}/).filter(Boolean).map((para, j) => (
                      <p key={j} style={{ color: TEXT_MID, fontSize: '0.9rem', lineHeight: 1.78, margin: '0 0 10px', fontWeight: 300 }}>{para.trim()}</p>
                    ))
                  )}
                </div>
              )
            })}

            <div style={{ padding: m ? '16px 20px' : '16px 28px', backgroundColor: SAND, borderTop: '1px solid rgba(42,32,24,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: TEXT_LIGHT }}>Allgemeine Tagesenergie · Tzolkin-Kalender</span>
              <PillButton to="/registrieren" variant="copper">Deine persönliche Analyse →</PillButton>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Salespage() {
  const jahresPreis = '270 €'
  const jahresMonat = '≈ 22,50 €/Monat'
  const m = useIsMobile()

  const grid2 = {
    display: 'grid',
    gridTemplateColumns: m ? '1fr' : '1fr 1fr',
    gap: m ? '32px' : '80px',
    alignItems: 'start',
  }
  const grid3 = {
    display: 'grid',
    gridTemplateColumns: m ? '1fr' : 'repeat(3, 1fr)',
    gap: m ? '8px' : '2px',
  }
  const sectionPad = { maxWidth: '1100px', margin: '0 auto', padding: m ? '48px 20px' : '80px 40px' }
  const sectionPadSm = { maxWidth: '800px', margin: '0 auto', padding: m ? '48px 20px' : '80px 40px' }
  const heroPad = { maxWidth: '860px', margin: '0 auto', textAlign: 'center', padding: m ? '48px 20px' : '100px 40px 80px' }

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', backgroundColor: CREAM }}>

      {/* 1. PATTERN INTERRUPT — Hero */}
      <section style={{ backgroundColor: CREAM, borderBottom: `1px solid rgba(42,32,24,0.08)` }}>
        <div style={{ ...heroPad }}>
          <Tag>Maya Tzolkin · Bewusstseinssystem</Tag>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
            <div style={{ height: '1px', width: '60px', backgroundColor: 'rgba(160,82,45,0.25)' }} />
            <div style={{ width: '52px', height: '52px', border: `1px solid rgba(160,82,45,0.3)`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', color: COPPER }}>☽</div>
            <div style={{ height: '1px', width: '60px', backgroundColor: 'rgba(160,82,45,0.25)' }} />
          </div>

          <Hero>
            Du arbeitest an dir.<br />Aber dieselben Muster<br />kommen trotzdem<br />immer wieder zurück.
          </Hero>

          <div style={{ maxWidth: '600px', margin: '0 auto 40px' }}>
            <P>
              Es liegt nicht an fehlender Disziplin. Es liegt daran, dass du das Muster noch nicht gelesen hast. Dein Geburtsdatum enthält einen Code, und dieser Code beschreibt, wie du wirklich funktionierst.
            </P>
          </div>

          <PillButton onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} variant="copper">ab 27 € / Monat · Jetzt Zugang sichern →</PillButton>
          <p style={{ color: TEXT_LIGHT, fontSize: '0.78rem', marginTop: '14px' }}>
            27 €/Monat · Jederzeit kündbar
          </p>
        </div>
      </section>

      {/* 2. SCHMERZ — Was sich wiederholt */}
      <section style={{ backgroundColor: SAND }}>
        <div style={sectionPad}>
          <div style={grid2}>
            <div>
              <Tag>Das kennst du</Tag>
              <H2>Du hast dich schon intensiv mit dir beschäftigt. Und trotzdem läuft vieles gleich.</H2>
            </div>
            <div style={{ paddingTop: '8px' }}>
              <FeatureRow num="1" text="Du weißt einiges über dich, du hast gelesen, vielleicht Seminare besucht, und trotzdem gibt es Muster, die immer wieder auftauchen: in Beziehungen, im Business, mit Geld und mit deiner Gesundheit." />
              <FeatureRow num="2" text="Manche Phasen laufen wie von selbst. Andere fühlen sich zäh an, egal was du tust, und du weißt nicht warum." />
              <FeatureRow num="3" text="Du weißt, was du verändern möchtest. Die Frage ist: Warum passiert es im entscheidenden Moment trotzdem nicht?" />
              <Line />
            </div>
          </div>
        </div>
      </section>

      {/* 3. WUNSCHZUSTAND */}
      <section style={{ backgroundColor: CREAM }}>
        <div style={sectionPadSm}>
          <BlockQuote>
            Stell dir vor, du weißt jeden Morgen, welche Energie dieser Tag trägt, bevor er beginnt. Und du kennst die Muster, die dein Leben bisher geprägt haben.
          </BlockQuote>
        </div>
      </section>

      {/* TAGESENERGIE DEMO */}
      <DailyEnergyDemo m={m} />

      {/* TRANSFORMATION — Vorher / Nachher */}
      <section style={{ backgroundColor: SAND }}>
        <div style={sectionPad}>
          <Tag>Die Transformation</Tag>
          <H2>Was sich verändert, wenn du deine kosmische Signatur kennst.</H2>
          <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: m ? '32px' : '48px', marginTop: '8px' }}>
            <div style={{ backgroundColor: DEEP, padding: '36px 32px' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.2em', color: COPPER_LIGHT, marginBottom: '24px' }}>Ohne MAYA</div>
              {[
                'Du stehst auf und weißt nicht, wo du heute anfangen sollst.',
                'Du läufst gegen die Energie an und fragst dich, warum es so schwer ist.',
                'Du triffst Entscheidungen ohne kosmischen Kontext.',
                'Du suchst in Büchern, Podcasts und Coaches nach Antworten für eine allgemeine Frage.',
                'Ein weiteres Jahr ohne das Gefühl, wirklich im Fluss zu sein.',
              ].map((text, i) => (
                <div key={i} style={{ display: 'flex', gap: '14px', marginBottom: '14px', alignItems: 'flex-start' }}>
                  <span style={{ color: COPPER_LIGHT, flexShrink: 0, marginTop: '3px' }}>–</span>
                  <span style={{ color: 'rgba(244,239,230,0.88)', fontSize: '0.9rem', lineHeight: 1.65, fontWeight: 300 }}>{text}</span>
                </div>
              ))}
            </div>
            <div style={{ backgroundColor: WARM, padding: '36px 32px', border: `1px solid ${COPPER}` }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.2em', color: COPPER_LIGHT, marginBottom: '24px' }}>Mit MAYA</div>
              {[
                'Du öffnest die App und weißt sofort, was dieser Tag von dir will.',
                'Du erkennst, wenn ein Tag Rückzug fordert statt Vorwärts, und nimmst dir die Erlaubnis.',
                'Du entscheidest mit dem Strom deiner kosmischen Energie statt gegen ihn.',
                'Du hast eine Antwort, die auf dein Geburtsdatum berechnet ist. Für dich. Nicht für alle.',
                '365 Tage, in denen du dich selbst tiefer verstehst als je zuvor.',
              ].map((text, i) => (
                <div key={i} style={{ display: 'flex', gap: '14px', marginBottom: '14px', alignItems: 'flex-start' }}>
                  <span style={{ color: COPPER_LIGHT, flexShrink: 0, fontSize: '0.6rem', marginTop: '6px' }}>◆</span>
                  <span style={{ color: 'rgba(244,239,230,0.9)', fontSize: '0.9rem', lineHeight: 1.65, fontWeight: 300 }}>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. LÖSUNG — Das System */}
      <section style={{ backgroundColor: WARM }}>
        <div style={sectionPad}>
          <div style={grid2}>
            <div>
              <Tag dark>Die Lösung</Tag>
              <H2 dark>Das Muster lesen. Mit dem ältesten Bewusstseinssystem der Welt.</H2>
              <P dark>Die Maya haben vor über 5.000 Jahren kein Zeitsystem entwickelt, sondern ein Bewusstseinssystem. Dein Geburtsdatum ergibt eine einzigartige Kombination aus Sonnensiegel und galaktischem Ton. Diese Kombination beschreibt, was dich antreibt, was dich blockiert und welches Thema sich durch dein ganzes Leben zieht.</P>
              <div style={{ marginTop: '32px' }}>
                <PillButton onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} variant="outline">Jetzt Zugang sichern →</PillButton>
              </div>
            </div>
            <div>
              <FeatureRow num="01" title="Dein Sonnensiegel" text="Was dich im Kern antreibt und wie du die Welt grundsätzlich wahrnimmst." dark />
              <FeatureRow num="02" title="Dein galaktischer Ton" text="Wie du auf andere wirkst, was dich herausfordert und wo deine besondere Kraft liegt." dark />
              <FeatureRow num="03" title="Dein persönliches Orakel" text="Die vier Energien, die dich begleiten: Stärken, Herausforderungen und verborgene Ressourcen." dark />
              <FeatureRow num="04" title="Tägliche Energie" text="Jeden Tag eine frische Analyse: welche Energie heute aktiv ist und wie du damit arbeitest." dark />
              <FeatureRow num="05" title="Energiekalender" text="Sehe auf einen Blick, welche Tage besonders kraftvoll für dich sind und welche zum Rückzug einladen." dark />
              <Line dark />
            </div>
          </div>
        </div>
      </section>

      {/* APP PREVIEW — Mockups */}
      <section style={{ backgroundColor: SAND }}>
        <div style={sectionPad}>
          <Tag>Die App</Tag>
          <H2>Dein persönliches Maya-Dashboard.</H2>

          <div style={{ ...grid3, gap: '16px', marginTop: '40px' }}>
            {[
              {
                icon: '◎',
                title: 'Deine Kernanalyse',
                desc: 'Sonnensiegel, galaktischer Ton, Orakel und dein Lebensthema. Alles in einer tiefen, persönlichen Analyse.',
                detail: 'Basiert auf deinem Geburtsdatum · KI-generiert · PDF-Download',
              },
              {
                icon: '◈',
                title: 'Energiekalender',
                desc: 'Sieh jeden Tag im Monat auf einen Blick. Aktions-, Kreativ-, Balance- und Ruhetage, immer im Überblick.',
                detail: 'Täglich aktuell · Klick für Tagesanalyse · Jahresübersicht',
              },
              {
                icon: '◇',
                title: 'Ereignis-Analysen',
                desc: 'Analysiere alles mit einem Datum: Beziehungen, Unternehmensstart, Verträge, wichtige Entscheidungen.',
                detail: '1 Ereignis im 1. Monat, +1 pro Monat · Im Jahrestarif sofort 12 · Erweiterbar',
              },
            ].map((card, i) => (
              <div key={i} style={{ backgroundColor: DEEP, padding: '32px 28px', borderRadius: '2px' }}>
                <div style={{ fontSize: '1.6rem', color: COPPER_LIGHT, marginBottom: '16px' }}>{card.icon}</div>
                <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', color: CREAM, marginBottom: '12px', lineHeight: 1.4 }}>{card.title}</div>
                <p style={{ color: '#e8e2d8', fontSize: '0.88rem', lineHeight: 1.75, margin: '0 0 16px', fontWeight: 400 }}>{card.desc}</p>
                <div style={{ fontSize: '0.72rem', color: COPPER_LIGHT, borderTop: '1px solid rgba(244,239,230,0.08)', paddingTop: '14px', lineHeight: 1.6 }}>{card.detail}</div>
              </div>
            ))}
          </div>

          {/* Zusatzanalysen Preview */}
          <div style={{ marginTop: '16px', backgroundColor: '#DDD5C2', padding: '32px 28px', borderRadius: '2px' }}>
            <div style={{ ...grid2, gap: '32px', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.18em', color: COPPER, marginBottom: '12px' }}>Zusatzanalysen</div>
                <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.3rem', color: TEXT, marginBottom: '12px', lineHeight: 1.4 }}>
                  Tiefe Analysen für jeden Lebensbereich.
                </div>
                <P small>Wenn du verstehen willst, wie die Maya-Energie sich in einem bestimmten Bereich auswirkt (Business, Gesundheit, Finanzen, Karriere, Beziehungen), buchst du diesen Bereich als monatliches Abo dazu und kannst jederzeit kündigen.</P>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: '8px' }}>
                {['Business-Analyse','Gesundheitsanalyse','Familienanalyse','Selbstausdruck-Analyse','Finanzanalyse','Karriere-Analyse','Lebensphasen-Analyse','Beziehungsmuster','Partnerschaftsanalyse','Einzel-Ereignisse'].map((item, i) => (
                  <div key={i} style={{ backgroundColor: CREAM, padding: '10px 14px', borderRadius: '2px', fontSize: '0.8rem', color: TEXT_MID, fontWeight: 400 }}>
                    <span style={{ color: COPPER, marginRight: '8px', fontSize: '0.6rem' }}>◆</span>{item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* 6. CTA — Preistabelle */}
      <section id="pricing" style={{ backgroundColor: SAND }}>
        <div style={sectionPad}>
          <Tag>Dein Zugang</Tag>
          <H2>Wähle deinen Einstieg.</H2>


          <div style={{ ...grid3, marginTop: '8px' }}>
            {/* Basis Mitgliedschaft */}
            <div style={{ backgroundColor: DEEP, padding: '40px 32px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.18em', color: COPPER_LIGHT, marginBottom: '20px' }}>Mitgliedschaft</div>
              <div style={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '2.8rem', fontWeight: 400, color: CREAM, lineHeight: 1 }}>27 €</div>
              <div style={{ color: 'rgba(244,239,230,0.85)', fontSize: '0.78rem', marginBottom: '4px', marginTop: '4px' }}>pro Monat</div>
              <div style={{ color: COPPER_LIGHT, fontSize: '0.78rem', marginBottom: '32px' }}>jederzeit kündbar</div>
              <Line dark />
              <div style={{ paddingTop: '24px' }}>
                {[
                  'Tägliche Energieanalyse',
                  'Monatliche Tiefenanalyse',
                  'Energiekalender (Heute)',
                  '1 Ereignis im 1. Monat, +1 pro Monat',
                  'PDF-Download jeder Analyse',
                  'Persönliches Maya-Profil',
                  'Jederzeit kündbar',
                ].map((item, i) => (
                  <div key={i} style={{ color: 'rgba(244,239,230,0.92)', fontWeight: 400, fontSize: '0.88rem', marginBottom: '11px', display: 'flex', gap: '12px' }}>
                    <span style={{ color: COPPER_LIGHT, flexShrink: 0 }}>·</span> {item}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '32px' }}>
                <PillButton to="/checkout?product=membershipMonthly" variant="copper">Jetzt starten →</PillButton>
              </div>
            </div>

            {/* Jahrestarif */}
            <div style={{ backgroundColor: '#2A1F14', padding: '40px 32px', position: 'relative', border: `1px solid ${COPPER}`, display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'absolute', top: '-1px', left: '50%', transform: 'translateX(-50%)', backgroundColor: COPPER, padding: '4px 16px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: CREAM, borderRadius: '0 0 4px 4px', whiteSpace: 'nowrap' }}>
                Empfohlen
              </div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.18em', color: COPPER_LIGHT, marginBottom: '20px' }}>Jahrestarif</div>
              <div style={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '2.8rem', fontWeight: 400, color: CREAM, lineHeight: 1 }}>{jahresPreis}</div>
              <div style={{ color: 'rgba(244,239,230,0.85)', fontSize: '0.78rem', marginBottom: '4px', marginTop: '4px' }}>pro Jahr</div>
              <div style={{ color: COPPER_LIGHT, fontSize: '0.78rem', marginBottom: '32px' }}>{jahresMonat}</div>
              <Line dark />
              <div style={{ paddingTop: '24px' }}>
                {[
                  'Alles aus der monatlichen Mitgliedschaft',
                  'Vollständiger Energiekalender',
                  'Tagesanalysen für jedes Datum',
                  '12 Ereignis-Analysen inklusive',
                  'Jahresanalyse für jeden Bereich',
                  'Business-Analyse inklusive',
                  'Gesundheitsanalyse inklusive',
                  'Familienanalyse inklusive',
                  'Selbstausdruck-Analyse inklusive',
                  'Finanzanalyse inklusive',
                  'Karriere-Analyse inklusive',
                  'Lebensphasen-Analyse inklusive',
                  'Beziehungsmuster inklusive',
                  'Partnerschaftsanalyse inklusive',
                  '2 Monate kostenlos',
                ].map((item, i) => (
                  <div key={i} style={{ color: 'rgba(244,239,230,0.92)', fontWeight: 400, fontSize: '0.88rem', marginBottom: '11px', display: 'flex', gap: '12px' }}>
                    <span style={{ color: COPPER_LIGHT, flexShrink: 0 }}>·</span> {item}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '32px' }}>
                <PillButton to="/checkout?product=membershipAnnual" variant="copper">Jahrestarif wählen →</PillButton>
              </div>
            </div>

            {/* Zusatzanalysen */}
            <div style={{ backgroundColor: '#DDD5C2', padding: '40px 32px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.18em', color: COPPER, marginBottom: '20px' }}>Zusatzanalysen</div>
              <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.2rem', fontWeight: 400, color: TEXT, marginBottom: '8px', lineHeight: 1.4 }}>Einzeln buchbar. <span style={{ fontSize: '1rem', color: COPPER }}>9 € / Analyse</span></div>
              <div style={{ color: TEXT_LIGHT, fontSize: '0.82rem', marginBottom: '32px' }}>Für die Bereiche, die gerade wichtig sind. Monatlich, jederzeit kündbar.</div>
              <Line />
              <div style={{ paddingTop: '24px' }}>
                {[
                  'Business-Analyse',
                  'Gesundheitsanalyse',
                  'Familienanalyse',
                  'Selbstausdruck-Analyse',
                  'Finanzanalyse',
                  'Karriere-Analyse',
                  'Lebensphasen-Analyse',
                  'Beziehungsmuster',
                  'Partnerschaftsanalyse',
                ].map((item, i) => (
                  <div key={i} style={{ color: TEXT, fontWeight: 400, fontSize: '0.88rem', marginBottom: '10px', display: 'flex', gap: '12px' }}>
                    <span style={{ color: COPPER, flexShrink: 0, fontSize: '0.6rem', marginTop: '5px' }}>◆</span> {item}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '32px' }}>
                <PillButton to="/zusatzanalysen" variant="dark">Analysen ansehen →</PillButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINALER CTA */}
      <section style={{ backgroundColor: CREAM }}>
        <div style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center', padding: m ? '48px 20px' : '100px 40px 80px' }}>
          <div style={{ width: '1px', height: '60px', backgroundColor: 'rgba(160,82,45,0.3)', margin: '0 auto 48px' }} />
          <H2>Du weißt wahrscheinlich längst, was du in deinem Leben besser verstehen möchtest.</H2>
          <P>
            Die spannendere Frage ist, welches Muster heute noch dafür sorgt, dass bestimmte Situationen immer wieder ähnlich verlaufen.<br />Genau dort beginnt der nächste Schritt.
          </P>
          <div style={{ marginTop: '40px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <PillButton onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} variant="copper">ab 27 € / Monat · Jetzt Zugang sichern →</PillButton>
          </div>
          <p style={{ color: TEXT_LIGHT, fontSize: '0.78rem', marginTop: '14px' }}>27 €/Monat · Jederzeit kündbar</p>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ backgroundColor: SAND }}>
        <div style={sectionPadSm}>
          <Tag>Häufige Fragen</Tag>
          <FaqItem
            question="Was genau ist der Maya Kalender?"
            answer="Der Maya Tzolkin ist ein 260-tägiger Zyklus aus 20 Sonnensiegeln und 13 galaktischen Tönen. Er ist kein Horoskop und keine Wahrsagerei. Er beschreibt Muster. Die Energie, unter der du geboren wurdest, hinterlässt eine Prägung. Diese Prägung zeigt sich in deiner Art zu denken, zu fühlen und zu handeln. Wenn du weißt, welche Energie dich antreibt, erkennst du auch, warum bestimmte Situationen immer wieder auftauchen. Dein Geburtsdatum ergibt eine einzigartige Kombination aus Siegel und Ton. Diese Kombination ist dein persönliches Maya-Kin und der Ausgangspunkt für alle Analysen in MAYA."
          />
          <FaqItem
            question="Wie wird meine Analyse erstellt?"
            answer="Wir berechnen dein persönliches Kin aus deinem Geburtsdatum. Eine KI, die mit einem tiefen Maya-Wissenssystem arbeitet, erstellt daraus deine Analyse. Die Sprache ist direkt und persönlich, kein generischer Text. Die tägliche Analyse erscheint jeden Morgen neu, die monatliche Tiefenanalyse geht weiter in die Tiefe und die Jahresanalyse fasst die wichtigsten Themen deines Lebenszyklus zusammen."
          />
          <FaqItem
            question="Was ist der Unterschied zwischen Monatsmitgliedschaft und Jahrestarif?"
            answer="Die Monatsmitgliedschaft gibt dir Zugang zur täglichen Energie, deiner Kernanalyse und dem Energiekalender für heute. Im Jahrestarif siehst du den vollständigen Energiekalender für jedes beliebige Datum, hast sofort 12 Ereignis-Analysen zur Verfügung, bekommst Jahresanalysen für alle Lebensbereiche freigeschaltet und zahlst gegenüber dem monatlichen Preis zwei Monate weniger."
          />
          <FaqItem
            question="Was sind Ereignis-Analysen?"
            answer="Manche Daten bleiben. Der erste Tag in einem neuen Job, eine Begegnung, die alles verändert hat, ein Vertrag, den du unterschrieben hast. Bei einer Ereignis-Analyse gibst du dieses Datum ein und MAYA zeigt dir, welche Energie damals aktiv war und was das für heute bedeutet. Im Grundtarif bekommst du jeden Monat einen weiteren Slot, im Jahrestarif sind es sofort 12."
          />
          <FaqItem
            question="Ist das Esoterik?"
            answer="Das kommt darauf an, was du darunter verstehst. Der Maya Tzolkin ist ein über 5.000 Jahre altes Zeitsystem. Manche nutzen es spirituell, andere nutzen es als Orientierungsrahmen. Beides ist in Ordnung. MAYA zwingt dir keine Weltsicht auf. Viele unserer Mitglieder haben keinen esoterischen Hintergrund und nutzen die Analysen einfach als Spiegel für sich selbst."
          />
          <FaqItem
            question="Wie kann ich kündigen?"
            answer="Du kannst jederzeit in deinem Profil kündigen, ohne Formulare oder Wartezeit. Die Kündigung gilt zum Ende des laufenden Abrechnungszeitraums. Deine bisher erstellten Analysen bleiben bis dahin vollständig abrufbar."
          />
          <Line />
        </div>
      </section>

    </div>
  )
}
