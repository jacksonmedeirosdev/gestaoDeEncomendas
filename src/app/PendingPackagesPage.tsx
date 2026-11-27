import { useMemo } from 'react'
import { PageContainer } from '../components/layout/PageContainer'
import { PendingList } from '../features/delivery/components/PendingList'
import { useAppStore } from '../store/appStore'

export function PendingPackagesPage() {
  const allPackages = useAppStore((state) => state.packages)
  const residents = useAppStore((state) => state.residents)
  const deliverPackages = useAppStore((state) => state.deliverPackages)
  const packages = useMemo(
    () => allPackages.filter((item) => item.status === 'pendente'),
    [allPackages],
  )

  return (
    <PageContainer
      title="Encomendas pendentes"
      description="Localize pacotes e registre a retirada."
    >
      <PendingList
        packages={packages}
        residents={residents}
        onDeliver={(packageIds, deliveredTo) =>
          deliverPackages(packageIds, deliveredTo)
        }
      />
    </PageContainer>
  )
}
