import { create } from 'zustand'
import { seedResidents, seedUsers } from '../data/seed'
import { createGroupedNotifications } from '../features/notifications/services/notificationService'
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
  addResident: (resident: Resident) => boolean
  startBatch: (batchId?: string) => void
  addScanItem: (item: ScanItem) => void
  updateScanItem: (itemId: string, changes: Partial<ScanItem>) => void
  removeScanItem: (itemId: string) => void
  setBatchStatus: (status: ReceiveBatch['status']) => void
  confirmBatch: () => Package[]
  markNotificationRead: (notificationId: string) => void
  deliverPackages: (
    packageIds: string[],
    deliveredTo?: string,
  ) => Package[]
  setPickupOnTheWay: (packageIds: string[], onTheWay: boolean) => void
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
  addResident: (resident) => {
    if (get().residents.some((existing) => existing.id === resident.id)) {
      return false
    }
    set((state) => ({ residents: [...state.residents, resident] }))
    return true
  },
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

    const notifications: AppNotification[] =
      createGroupedNotifications(newPackages, receivedAt)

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
  deliverPackages: (packageIds, deliveredTo) => {
    const state = get()
    const selected = new Set(packageIds)
    const deliveredAt = new Date().toISOString()
    const deliveredPackages = state.packages
      .filter(
        (packageItem) =>
          selected.has(packageItem.id) && packageItem.status === 'pendente',
      )
      .map((packageItem) => ({
        ...packageItem,
        status: 'entregue' as const,
        deliveredAt,
        deliveredTo: deliveredTo?.trim() || undefined,
        pickupOnTheWay: false,
      }))

    if (deliveredPackages.length === 0) return []

    set((current) => ({
      packages: current.packages.map((packageItem) =>
        selected.has(packageItem.id) && packageItem.status === 'pendente'
          ? {
              ...packageItem,
              status: 'entregue',
              deliveredAt,
              deliveredTo: deliveredTo?.trim() || undefined,
              pickupOnTheWay: false,
            }
          : packageItem,
      ),
    }))
    return deliveredPackages
  },
  setPickupOnTheWay: (packageIds, onTheWay) =>
    set((state) => {
      const selected = new Set(packageIds)
      return {
        packages: state.packages.map((packageItem) =>
          selected.has(packageItem.id)
            ? { ...packageItem, pickupOnTheWay: onTheWay }
            : packageItem,
        ),
      }
    }),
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
