import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './app/LoginPage'
import { PlaceholderPage } from './app/PlaceholderPage'
import { StyleguidePage } from './app/StyleguidePage'
import { ProfileLayout } from './components/layout/ProfileLayout'
import { AppError } from './errors/AppError'
import { ProtectedRoute } from './features/auth/components/ProtectedRoute'
import { useAuth } from './features/auth/hooks/useAuth'
import { ReceivePackagesPage } from './app/ReceivePackagesPage'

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
            element={
              <PlaceholderPage
                title="Resumo do lote"
                description="Revise os pacotes antes da confirmação."
                emptyTitle="Nenhum item no lote"
                emptyDescription="Volte para a captura para adicionar pacotes."
              />
            }
          />
          <Route
            path="/portaria/pendentes"
            element={
              <PlaceholderPage
                title="Encomendas pendentes"
                description="Consulte os pacotes aguardando retirada."
                emptyTitle="Nenhuma encomenda pendente"
                emptyDescription="Os pacotes confirmados aparecerão aqui."
              />
            }
          />
          <Route
            path="/portaria/historico"
            element={
              <PlaceholderPage
                title="Histórico da portaria"
                description="Encomendas entregues e retiradas."
                emptyTitle="Nenhuma entrega registrada"
                emptyDescription="As retiradas confirmadas aparecerão neste histórico."
              />
            }
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="morador" />}>
        <Route element={<ProfileLayout role="morador" />}>
          <Route
            path="/morador"
            element={
              <PlaceholderPage
                title="Minhas encomendas"
                description="Pacotes aguardando retirada na portaria."
                emptyTitle="Nenhuma encomenda pendente"
                emptyDescription="Quando uma encomenda chegar, ela aparecerá aqui."
              />
            }
          />
          <Route
            path="/morador/notificacoes"
            element={
              <PlaceholderPage
                title="Notificações"
                description="Avisos sobre encomendas recebidas."
                emptyTitle="Nenhuma notificação"
                emptyDescription="Novos avisos aparecerão nesta tela."
              />
            }
          />
          <Route
            path="/morador/historico"
            element={
              <PlaceholderPage
                title="Histórico"
                description="Encomendas retiradas anteriormente."
                emptyTitle="Nenhuma encomenda retirada"
                emptyDescription="As retiradas aparecerão neste histórico."
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default App
