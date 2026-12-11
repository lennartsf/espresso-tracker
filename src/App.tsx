import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MarketingLayout } from './marketing/MarketingLayout'
import { Landing } from './marketing/Landing'
import { Try } from './marketing/Try'
import { Login } from './marketing/auth/Login'
import { Signup } from './marketing/auth/Signup'
import { ForgotPassword } from './marketing/auth/ForgotPassword'
import { ResetPassword } from './marketing/auth/ResetPassword'
import { AuthProvider } from './lib/AuthContext'
import { ThemeProvider } from './lib/ThemeContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RecoveryRedirect } from './components/RecoveryRedirect'
import { Dashboard } from './pages/Dashboard'
import { NewShot } from './pages/NewShot'
import { ShotHistory } from './pages/ShotHistory'
import { CoffeeManager } from './pages/CoffeeManager'
import { Analysis } from './pages/Analysis'
import { Roasters } from './pages/Roasters'
import { ShotDetail } from './pages/ShotDetail'
import { Equipment } from './pages/Equipment'
import { Brews } from './pages/Brews'
import { NewBrew } from './pages/NewBrew'
import { BrewDetail } from './pages/BrewDetail'
import { Guide } from './pages/Guide'
import { GuideDetail } from './pages/GuideDetail'
import { Glossary } from './pages/Glossary'
import { Animate } from './pages/Animate'
import { AnimateDetail } from './pages/AnimateDetail'
import { SettingsPage } from './pages/SettingsPage'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
      <AuthProvider>
      <BrowserRouter>
        <RecoveryRedirect />
        <Routes>
          {/* Öffentliche Website (Dark Premium) */}
          <Route element={<MarketingLayout />}>
            <Route index element={<Landing />} />
            <Route path="try" element={<Try />} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
          </Route>

          {/* App (Tracker) — alles unter /app/*, hinter Login */}
          <Route path="app" element={<ProtectedRoute />}>
            <Route index element={<Dashboard />} />
            <Route path="shots" element={<ShotHistory />} />
            <Route path="shots/new" element={<NewShot />} />
            <Route path="shots/:id" element={<ShotDetail />} />
            <Route path="analysis" element={<Analysis />} />
            <Route path="coffees" element={<CoffeeManager />} />
            <Route path="roasters" element={<Roasters />} />
            <Route path="equipment" element={<Equipment />} />
            <Route path="brews" element={<Brews />} />
            <Route path="brews/new" element={<NewBrew />} />
            <Route path="brews/:id" element={<BrewDetail />} />
            <Route path="guide" element={<Guide />} />
            <Route path="guide/:id" element={<GuideDetail />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="animate" element={<Animate />} />
            <Route path="animate/:id" element={<AnimateDetail />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
