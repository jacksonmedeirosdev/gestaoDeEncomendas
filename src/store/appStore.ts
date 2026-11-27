import { create } from 'zustand'
import { seedResidents, seedUsers } from '../data/seed'
import type {
  AppNotification,
  Package,
  ReceiveBatch,
  Resident,
  ScanItem,
  User,
} from '../types'

interface AppStore {
  currentUser: User | null
  users: User[]
  residents: Resident[]
  packages: Package[]
  notifications: AppNotification[]
  batch: ReceiveBatch

  login: (user: User) => void
  logout: () => void
  setResidents: (residents: Resident[]) => void
  startBatch: (batchId?: string) => void
  addScanItem: (item: ScanItem) => void
  updateScanItem: (itemId: string, changes: Partial<ScanItem>) => void
  removeScanItem: (itemId: string) => void
  setBatchStatus: (status: ReceiveBatch['status']) => void
  confirmBatch: () => Package[]
  markNotificationRead: (notificationId: string) => void
  resetStore: () => void
}

const createInitialBatch = (): ReceiveBatch => ({
  id: 'batch-inicial',
  items: [],
  status: 'capturando',
  createdAt: new Date(0).toISOString(),
})

export const useAppStore = create<AppStore>((set, get) => ({
  currentUser: null,
  users: seedUsers,
  residents: seedResidents,
  packages: [],
  notifications: [],
  batch: createInitialBatch(),

  login: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),
  setResidents: (residents) => set({ residents }),
  startBatch: (batchId = `batch-${Date.now()}`) =>
    set({
      batch: {
        id: batchId,
        items: [],
        status: 'capturando',
        createdAt: new Date().toISOString(),
      },
    }),
  addScanItem: (item) =>
    set((state) => ({
      batch: { ...state.batch, items: [...state.batch.items, item] },
    })),
  updateScanItem: (itemId, changes) =>
    set((state) => ({
      batch: {
        ...state.batch,
        items: state.batch.items.map((item) =>
          item.id === itemId ? { ...item, ...changes } : item,
        ),
      },
    })),
  removeScanItem: (itemId) =>
    set((state) => ({
      batch: {
        ...state.batch,
        items: state.batch.items.filter((item) => item.id !== itemId),
      },
    })),
  setBatchStatus: (status) =>
    set((state) => ({ batch: { ...state.batch, status } })),
  confirmBatch: () => {
    const state = get()
    const associatedItems = state.batch.items.filter(
      (item) => item.residentIdSelecionado,
    )
    if (
      state.batch.items.length === 0 ||
      state.batch.status === 'confirmado' ||
      associatedItems.length !== state.batch.items.length
    ) {
      return []
    }

    const receivedAt = new Date().toISOString()
    const newPackages: Package[] = associatedItems.map((item) => ({
      id: `package-${item.id}`,
      residentId: item.residentIdSelecionado as string,
      status: 'pendente',
      labelImage: item.labelImage,
      packageImage: item.packageImage,
      rawText: item.result?.rawText ?? '',
      transportadora: item.result?.camposExtraidos.transportadora,
      trackingCode: item.result?.camposExtraidos.trackingCode,
      receivedAt,
      batchId: state.batch.id,
    }))

    const grouped = newPackages.reduce<Record<string, string[]>>(
      (result, packageItem) => {
        result[packageItem.residentId] ??= []
        result[packageItem.residentId].push(packageItem.id)
        return result
      },
      {},
    )
    const notifications: AppNotification[] = Object.entries(grouped).map(
      ([residentId, packageIds]) => {
        const count = packageIds.length
        return {
          id: `notification-${residentId}-${Date.now()}`,
          residentId,
          tipo: 'encomenda_recebida',
          mensagem:
            count === 1
              ? 'Chegou 1 encomenda para você na portaria'
              : `Você tem ${count} encomendas aguardando na portaria`,
          packageIds,
          createdAt: receivedAt,
          read: false,
        }
      },
    )

    set((current) => ({
      packages: [...current.packages, ...newPackages],
      notifications: [...current.notifications, ...notifications],
      batch: {
        id: `batch-${Date.now()}`,
        items: [],
        status: 'confirmado',
        createdAt: new Date().toISOString(),
      },
    }))
    return newPackages
  },
  markNotificationRead: (notificationId) =>
    set((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification,
      ),
    })),
  resetStore: () =>
    set({
      currentUser: null,
      users: seedUsers,
      residents: seedResidents,
      packages: [],
      notifications: [],
      batch: createInitialBatch(),
    }),
}))
