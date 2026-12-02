import { useEffect } from 'react'
import { PageContainer } from '../components/layout/PageContainer'
import { EmptyState } from '../components/ui/EmptyState'
import { PackageCaptureStepper } from '../features/receiving/components/PackageCaptureStepper'
import { ScanQueueList } from '../features/receiving/components/ScanQueueList'
import { useScanQueue } from '../features/receiving/hooks/useScanQueue'
import { useAppStore } from '../store/appStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function ReceivePackagesPage() {
  const navigate = useNavigate()
  const batch = useAppStore((state) => state.batch)
  const residents = useAppStore((state) => state.residents)
  const startBatch = useAppStore((state) => state.startBatch)
  const removeScanItem = useAppStore((state) => state.removeScanItem)
  const updateScanItem = useAppStore((state) => state.updateScanItem)
  const setBatchStatus = useAppStore((state) => state.setBatchStatus)
  const { retry, cancel, enqueue } = useScanQueue(3)

  useEffect(() => {
    if (batch.status === 'confirmado' || batch.items.length === 0) {
      if (batch.status === 'confirmado') startBatch()
    }
  }, [batch.status, batch.items.length, startBatch])

  return (
    <PageContainer
      title="Receber encomendas"
      description="Capture as etiquetas e os pacotes em lote."
    >
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <PackageCaptureStepper />
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-text">
              Fila em tempo real ({batch.items.length})
            </h2>
            {batch.items.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  setBatchStatus('revisando')
                  navigate('/portaria/receber/resumo')
                }}
              >
                Ver resumo
              </Button>
            )}
          </div>
          {batch.items.length === 0 ? (
            <EmptyState
              title="Nenhum pacote na fila"
              description="Fotografe a etiqueta e depois o pacote para iniciar."
            />
          ) : (
            <ScanQueueList
              items={batch.items}
              residents={residents}
              onRetry={(item) => retry(item)}
              onRemove={(itemId) => {
                cancel(itemId)
                removeScanItem(itemId)
              }}
              onResidentChange={(itemId, residentId) =>
                updateScanItem(itemId, { residentIdSelecionado: residentId })
              }
              onReread={(item) => {
                updateScanItem(item.id, {
                  status: 'na_fila',
                  retryCount: 0,
                  errorMessage: undefined,
                })
                enqueue(item)
              }}
            />
          )}
        </section>
      </div>
    </PageContainer>
  )
}
