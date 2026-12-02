import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './app/LoginPage'
import { PlaceholderPage } from './app/PlaceholderPage'
import { StyleguidePage } from './app/StyleguidePage'
import { ProfileLayout } from './components/layout/ProfileLayout'
import { AppError } from './errors/AppError'
import { ProtectedRoute } from './features/auth/components/ProtectedRoute'
import { useAuth } from './features/auth/hooks/useAuth'
import { ReceivePackagesPage } from './app/ReceivePackagesPage'
import { BatchSummaryPage } from './app/BatchSummaryPage'
import { PendingPackagesPage } from './app/PendingPackagesPage'
import { ResidentPackagesPage } from './app/ResidentPackagesPage'
import { ResidentNotificationsPage } from './app/ResidentNotificationsPage'
import { HistoryPage } from './app/HistoryPage'
import { ResidentsPage } from './app/ResidentsPage'

function ErrorTestPage(): never {
  throw new AppError('OCR_FAILED', 'Falha simulada da página de teste', {
    operacao: 'erro forçado',
    itemId: 'teste',
  })
}

function RootRedirect() {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  return (
    <Navigate
      to={currentUser.perfil === 'portaria' ? '/portaria' : '/morador'}
      replace
    />
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/styleguide" element={<StyleguidePage />} />
      <Route path="/error-test" element={<ErrorTestPage />} />

      <Route element={<ProtectedRoute role="portaria" />}>
        <Route element={<ProfileLayout role="portaria" />}>
          <Route
            path="/portaria"
            element={
              <PlaceholderPage
                title="Painel da portaria"
                description="Visão geral das operações da portaria."
                emptyTitle="Nenhuma operação pendente"
                emptyDescription="Use o menu para iniciar o recebimento ou consultar encomendas."
              />
            }
          />
          <Route
            path="/portaria/receber"
            element={<ReceivePackagesPage />}
          />
          <Route
            path="/portaria/receber/resumo"
            element={<BatchSummaryPage />}
          />
          <Route
            path="/portaria/pendentes"
            element={<PendingPackagesPage />}
          />
          <Route
            path="/portaria/moradores"
            element={<ResidentsPage />}
          />
          <Route
            path="/portaria/historico"
            element={<HistoryPage role="portaria" />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="morador" />}>
        <Route element={<ProfileLayout role="morador" />}>
          <Route
            path="/morador"
            element={<ResidentPackagesPage />}
          />
          <Route
            path="/morador/notificacoes"
            element={<ResidentNotificationsPage />}
          />
          <Route
            path="/morador/historico"
            element={<HistoryPage role="morador" />}
          />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default App
