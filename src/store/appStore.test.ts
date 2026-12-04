import { beforeEach, describe, expect, it } from 'vitest'
import { seedResidents, seedUsers } from '../data/seed'
import type { Resident, ScanItem } from '../types'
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
    expect(state.residents).toHaveLength(seedResidents.length)
  })

  it('atualiza o usuário autenticado e faz logout', () => {
    useAppStore.getState().login(seedUsers[0])
    expect(useAppStore.getState().currentUser?.perfil).toBe('portaria')
    useAppStore.getState().logout()
    expect(useAppStore.getState().currentUser).toBeNull()
  })

  it('cadastra moradores sem substituir os registros existentes', () => {
    const resident: Resident = {
      id: 'resident-new',
      nomeCompleto: 'Novo Morador',
      variacoesNome: ['N. Morador'],
      bloco: 'E',
      apartamento: '501',
      telefone: '(11) 90000-0011',
    }

    expect(useAppStore.getState().addResident(resident)).toBe(true)
    expect(useAppStore.getState().residents).toHaveLength(seedResidents.length + 1)
    expect(useAppStore.getState().residents.at(-1)).toEqual(resident)
  })

  it('impede o cadastro de identificador duplicado', () => {
    const resident: Resident = {
      id: 'resident-1',
      nomeCompleto: 'Duplicado',
      bloco: 'A',
      apartamento: '999',
      telefone: '(11) 90000-9999',
    }

    expect(useAppStore.getState().addResident(resident)).toBe(false)
    expect(useAppStore.getState().residents).toHaveLength(seedResidents.length)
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

  it('entrega várias encomendas de uma vez e mantém no histórico', () => {
    useAppStore.getState().startBatch('batch-entrega')
    useAppStore.getState().addScanItem(scanItem('1', 'resident-1'))
    useAppStore.getState().addScanItem(scanItem('2', 'resident-1'))
    const created = useAppStore.getState().confirmBatch()

    const delivered = useAppStore
      .getState()
      .deliverPackages(created.map((item) => item.id), 'Ana Souza')

    expect(delivered).toHaveLength(2)
    expect(delivered.every((item) => item.status === 'entregue')).toBe(true)
    expect(delivered.every((item) => item.deliveredAt)).toBe(true)
    expect(useAppStore.getState().packages.filter((item) => item.status === 'pendente')).toHaveLength(0)
  })

  it('confirma um lote completo de 20 pacotes distribuídos entre moradores', () => {
    useAppStore.getState().startBatch('batch-20')
    for (let index = 1; index <= 20; index++) {
      useAppStore
        .getState()
        .addScanItem(scanItem(String(index), `resident-${((index - 1) % 10) + 1}`))
    }

    const created = useAppStore.getState().confirmBatch()

    expect(created).toHaveLength(20)
    expect(created.every((item) => item.status === 'pendente')).toBe(true)
    expect(useAppStore.getState().notifications).toHaveLength(10)
  })

  it('marca uma encomenda como "vou retirar" e permite limpar o sinal', () => {
    useAppStore.getState().startBatch('batch-retirada')
    useAppStore.getState().addScanItem(scanItem('1', 'resident-1'))
    const created = useAppStore.getState().confirmBatch()

    useAppStore.getState().setPickupOnTheWay([created[0].id], true)
    expect(useAppStore.getState().packages[0].pickupOnTheWay).toBe(true)

    useAppStore.getState().setPickupOnTheWay([created[0].id], false)
    expect(useAppStore.getState().packages[0].pickupOnTheWay).toBe(false)
  })
})
