import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import Layout from './components/Layout.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import Salespage from './pages/Salespage.jsx'
import Login from './pages/Login.jsx'
import Registrieren from './pages/Registrieren.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Tagesenergie from './pages/Tagesenergie.jsx'
import Wochenenergie from './pages/Wochenenergie.jsx'
import Monatsanalyse from './pages/Monatsanalyse.jsx'
import MeineAnalysen from './pages/MeineAnalysen.jsx'
import Profil from './pages/Profil.jsx'
import Impressum from './pages/Impressum.jsx'
import Datenschutz from './pages/Datenschutz.jsx'
import Admin from './pages/Admin.jsx'
import AnalysePage from './pages/AnalysePage.jsx'
import AnalyseEvent from './pages/AnalyseEvent.jsx'
import PartnerschaftsanalysePage from './pages/PartnerschaftsanalysePage.jsx'
import Kalender from './pages/Kalender.jsx'
import MayaInfo from './pages/MayaInfo.jsx'
import Checkout from './pages/Checkout.jsx'
import ZusatzanalysenPage from './pages/ZusatzanalysenPage.jsx'
import MayaKI from './pages/MayaKI.jsx'
import ChatHistory from './pages/ChatHistory.jsx'
import PasswortAendern from './pages/PasswortAendern.jsx'
import PasswortSetzen from './pages/PasswortSetzen.jsx'
import WorkshopLogin from './pages/WorkshopLogin.jsx'
import { hasMembership } from './lib/membership.js'

function AdminRoute({ children }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--color-gold)', fontSize: '0.85rem', letterSpacing: '0.1em' }} className="pulse-gold">
          BEWUSSTSEIN.OHNE.LIMIT
        </div>
      </div>
    )
  }

  if (!user || !profile?.is_admin) return <Navigate to="/dashboard" replace />

  return children
}

function ProtectedRoute({ children, requireMembership = false }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--color-gold)', fontSize: '0.85rem', letterSpacing: '0.1em' }} className="pulse-gold">
          BEWUSSTSEIN.OHNE.LIMIT
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (profile?.must_change_password) return <Navigate to="/passwort-aendern" replace />

  if (requireMembership && profile && !hasMembership(profile)) {
    return <Navigate to={`/checkout?product=membershipMonthly`} replace />
  }

  return children
}

function AppRoutes() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Salespage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/workshop-login" element={<WorkshopLogin />} />
        <Route path="/registrieren" element={<Registrieren />} />
        <Route path="/impressum" element={<Impressum />} />
        <Route path="/datenschutz" element={<Datenschutz />} />
        <Route path="/zusatzanalysen" element={<ZusatzanalysenPage />} />
        <Route path="/jahrestarif" element={<Navigate to="/#pricing" replace />} />

        <Route path="/dashboard" element={<ProtectedRoute requireMembership><Dashboard /></ProtectedRoute>} />
        <Route path="/tagesenergie" element={<ProtectedRoute requireMembership><Tagesenergie /></ProtectedRoute>} />
        <Route path="/wochenenergie" element={<ProtectedRoute requireMembership><Wochenenergie /></ProtectedRoute>} />
        <Route path="/kalender" element={<ProtectedRoute requireMembership><Kalender /></ProtectedRoute>} />
        <Route path="/monatsanalyse" element={<ProtectedRoute requireMembership><Monatsanalyse /></ProtectedRoute>} />
        <Route path="/analysen" element={<ProtectedRoute requireMembership><MeineAnalysen /></ProtectedRoute>} />
        <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requireMembership><Admin /></ProtectedRoute>} />
        <Route path="/analyse/event/:eventId" element={<ProtectedRoute requireMembership><AnalyseEvent /></ProtectedRoute>} />
        <Route path="/analyse/partnerschaft" element={<ProtectedRoute requireMembership><PartnerschaftsanalysePage /></ProtectedRoute>} />
        <Route path="/analyse/:type" element={<ProtectedRoute requireMembership><AnalysePage /></ProtectedRoute>} />
        <Route path="/maya-kalender" element={<ProtectedRoute requireMembership><MayaInfo /></ProtectedRoute>} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/passwort-aendern" element={<ProtectedRoute><PasswortAendern /></ProtectedRoute>} />
        <Route path="/passwort-setzen" element={<PasswortSetzen />} />
        <Route path="/maya-ki" element={<AdminRoute><MayaKI /></AdminRoute>} />
        <Route path="/chat-verlauf" element={<AdminRoute><ChatHistory /></AdminRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
