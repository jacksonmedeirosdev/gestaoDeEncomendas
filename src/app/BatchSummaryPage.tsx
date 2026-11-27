import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { PageContainer } from '../components/layout/PageContainer'
import { BatchSummary } from '../features/receiving/components/BatchSummary'
import { ResidentGroupList } from '../features/receiving/components/ResidentGroupList'
import { useAppStore } from '../store/appStore'

export function BatchSummaryPage() {
  const navigate = useNavigate()
  const batch = useAppStore((state) => state.batch)
  const residents = useAppStore((state) => state.residents)
  const setBatchStatus = useAppStore((state) => state.setBatchStatus)
  const confirmBatch = useAppStore((state) => state.confirmBatch)

  const unassigned = batch.items.filter(
    (item) =>
      !item.residentIdSelecionado ||
      item.status === 'na_fila' ||
      item.status === 'lendo',
  )
  const problemCount = batch.items.filter(
    (item) =>
      item.status === 'erro' ||
      item.status === 'revisao' ||
      !item.residentIdSelecionado,
  ).length
  const canConfirm = batch.items.length > 0 && unassigned.length === 0

  const handleConfirm = () => {
    if (!canConfirm) return
    const packages = confirmBatch()
    if (packages.length !== batch.items.length) return
    navigate('/portaria/pendentes', { replace: true })
  }

  return (
    <PageContainer
      title="Resumo do lote"
      description="Confira os pacotes antes de confirmar o recebimento."
    >
      <div className="space-y-6">
        <BatchSummary
          total={batch.items.length}
          pendingProblems={problemCount}
        />
        <ResidentGroupList items={batch.items} residents={residents} />
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setBatchStatus('capturando')
              navigate('/portaria/receber')
            }}
          >
            Voltar à captura
          </Button>
          <Button onClick={handleConfirm} disabled={!canConfirm}>
            Confirmar lote
          </Button>
        </div>
        {!canConfirm && (
          <p role="status" className="text-sm font-semibold text-status-error">
            Associe todos os pacotes a moradores e aguarde a fila terminar antes de confirmar.
          </p>
        )}
      </div>
    </PageContainer>
  )
}
