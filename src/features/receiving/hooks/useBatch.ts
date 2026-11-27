import { useAppStore } from '../../../store/appStore'

export function useBatch() {
  const batch = useAppStore((state) => state.batch)
  const startBatch = useAppStore((state) => state.startBatch)
  const addScanItem = useAppStore((state) => state.addScanItem)
  const updateScanItem = useAppStore((state) => state.updateScanItem)
  const removeScanItem = useAppStore((state) => state.removeScanItem)
  const setBatchStatus = useAppStore((state) => state.setBatchStatus)
  const confirmBatch = useAppStore((state) => state.confirmBatch)

  return {
    batch,
    startBatch,
    addScanItem,
    updateScanItem,
    removeScanItem,
    setBatchStatus,
    confirmBatch,
  }
}
