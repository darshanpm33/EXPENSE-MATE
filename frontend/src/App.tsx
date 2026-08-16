import React from 'react'
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useThemeStore, useAuthStore } from './store'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import GroupsPage from './pages/GroupsPage'
import GroupDetailPage from './pages/GroupDetailPage'
import ExpensesPage from './pages/ExpensesPage'
import SettlementsPage from './pages/SettlementsPage'
import AIAssistantPage from './pages/AIAssistantPage'
import AnalyticsPage from './pages/AnalyticsPage'
import GamificationPage from './pages/GamificationPage'
import ProfilePage from './pages/ProfilePage'
import ReceiptScannerPage from './pages/ReceiptScannerPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { theme } = useThemeStore()

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-800)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-primary)',
            borderRadius: '12px',
            backdropFilter: 'blur(20px)',
          },
          duration: 4000,
        }}
        richColors
      />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected app routes */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="groups" element={<GroupsPage />} />
          <Route path="groups/:id" element={<GroupDetailPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="settlements" element={<SettlementsPage />} />
          <Route path="ai-assistant" element={<AIAssistantPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="gamification" element={<GamificationPage />} />
          <Route path="receipt-scanner" element={<ReceiptScannerPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Legacy short paths — redirect to /app/... for backward compat */}
        <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/groups" element={<Navigate to="/app/groups" replace />} />
        <Route path="/groups/:id" element={<Navigate to="/app/groups/:id" replace />} />
        <Route path="/expenses" element={<Navigate to="/app/expenses" replace />} />
        <Route path="/settlements" element={<Navigate to="/app/settlements" replace />} />
        <Route path="/ai-assistant" element={<Navigate to="/app/ai-assistant" replace />} />
        <Route path="/analytics" element={<Navigate to="/app/analytics" replace />} />
        <Route path="/gamification" element={<Navigate to="/app/gamification" replace />} />
        <Route path="/receipt-scanner" element={<Navigate to="/app/receipt-scanner" replace />} />
        <Route path="/profile" element={<Navigate to="/app/profile" replace />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
