import { useMemo } from 'react'
import { PageContainer } from '../components/layout/PageContainer'
import { MyPackagesList } from '../features/resident-area/components/MyPackagesList'
import { useAppStore } from '../store/appStore'

export function ResidentPackagesPage() {
  const currentUser = useAppStore((state) => state.currentUser)
  const residentId = currentUser?.residentId
  const allPackages = useAppStore((state) => state.packages)
  const packages = useMemo(
    () =>
      allPackages.filter(
      (item) =>
        item.residentId === residentId && item.status === 'pendente',
      ),
    [allPackages, residentId],
  )
  const setPickupOnTheWay = useAppStore((state) => state.setPickupOnTheWay)

  return (
    <PageContainer
      title="Minhas encomendas"
      description="Pacotes aguardando retirada na portaria."
    >
      <MyPackagesList
        packages={packages}
        onPickupOnTheWay={(packageIds) =>
          setPickupOnTheWay(packageIds, true)
        }
      />
    </PageContainer>
  )
}
