import type { AppNotification, Package } from '../../../types'

export function createGroupedNotifications(
  packages: Package[],
  createdAt: string,
): AppNotification[] {
  const grouped = packages.reduce<Record<string, string[]>>(
    (result, packageItem) => {
      result[packageItem.residentId] ??= []
      result[packageItem.residentId].push(packageItem.id)
      return result
    },
    {},
  )

  return Object.entries(grouped).map(([residentId, packageIds]) => ({
    id: `notification-${residentId}-${createdAt}-${packageIds.join('-')}`,
    residentId,
    tipo: 'encomenda_recebida',
    mensagem:
      packageIds.length === 1
        ? 'Chegou 1 encomenda para você na portaria'
        : `Você tem ${packageIds.length} encomendas na portaria`,
    packageIds,
    createdAt,
    read: false,
  }))
}
