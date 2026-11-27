import { beforeEach, describe, expect, it } from 'vitest'
import { seedUsers } from '../data/seed'
import type { ScanItem } from '../types'
import { useAppStore } from './appStore'

const scanItem = (id: string, residentIdSelecionado?: string): ScanItem => ({
  id,
  labelImage: `label-${id}`,
  packageImage: `package-${id}`,
  status: 'lido',
  residentIdSelecionado,
  retryCount: 0,
  result: {
    rawText: 'Texto fictício',
    camposExtraidos: {},
    confidence: 0.9,
    candidatosAlternativos: [],
  },
})

describe('appStore', () => {
  beforeEach(() => {
    useAppStore.getState().resetStore()
  })

  it('carrega o seed ao abrir o app', () => {
    const state = useAppStore.getState()
    expect(state.users).toEqual(seedUsers)
    expect(state.residents).toHaveLength(10)
  })

  it('atualiza o usuário autenticado e faz logout', () => {
    useAppStore.getState().login(seedUsers[0])
    expect(useAppStore.getState().currentUser?.perfil).toBe('portaria')
    useAppStore.getState().logout()
    expect(useAppStore.getState().currentUser).toBeNull()
  })

  it('adiciona, atualiza e remove itens do lote', () => {
    useAppStore.getState().startBatch('batch-teste')
    useAppStore.getState().addScanItem(scanItem('1'))
    useAppStore.getState().updateScanItem('1', { status: 'revisao' })
    expect(useAppStore.getState().batch.items[0].status).toBe('revisao')
    useAppStore.getState().removeScanItem('1')
    expect(useAppStore.getState().batch.items).toHaveLength(0)
  })

  it('confirma somente um lote totalmente associado e agrupa notificações', () => {
    useAppStore.getState().startBatch('batch-teste')
    useAppStore
      .getState()
      .addScanItem(scanItem('1', 'resident-1'))
    useAppStore
      .getState()
      .addScanItem(scanItem('2', 'resident-1'))
    const packages = useAppStore.getState().confirmBatch()

    expect(packages).toHaveLength(2)
    expect(useAppStore.getState().notifications).toHaveLength(1)
    expect(useAppStore.getState().notifications[0].mensagem).toContain('2')
    expect(useAppStore.getState().batch.items).toHaveLength(0)
  })

  it('não confirma lote com item sem morador', () => {
    useAppStore.getState().startBatch('batch-incompleto')
    useAppStore.getState().addScanItem(scanItem('1'))

    expect(useAppStore.getState().confirmBatch()).toEqual([])
    expect(useAppStore.getState().packages).toHaveLength(0)
    expect(useAppStore.getState().notifications).toHaveLength(0)
  })

  it('atualiza o status de um item pelo callback da fila', () => {
    useAppStore.getState().startBatch('batch-status')
    useAppStore.getState().addScanItem(scanItem('status'))
    useAppStore.getState().updateScanItem('status', {
      status: 'lendo',
      result: scanItem('status').result,
    })
    expect(useAppStore.getState().batch.items[0].status).toBe('lendo')
  })
})
