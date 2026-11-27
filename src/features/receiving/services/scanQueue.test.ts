import { describe, expect, it } from 'vitest'
import type { ScanResult } from '../../../types'
import type { LabelReader } from './labelReader'
import { ScanQueue } from './scanQueue'

const result: ScanResult = {
  rawText: 'teste',
  camposExtraidos: {},
  confidence: 0.9,
  candidatosAlternativos: [],
}

describe('ScanQueue', () => {
  it('limita a concorrência a 3', async () => {
    let active = 0
    let maximum = 0
    let drained = false
    const reader: LabelReader = {
      async read() {
        active++
        maximum = Math.max(maximum, active)
        await new Promise((resolve) => setTimeout(resolve, 20))
        active--
        return result
      },
    }
    const queue = new ScanQueue(reader, 3, {
      onQueueDrain: () => {
        drained = true
      },
    })
    for (let index = 0; index < 20; index++) {
      queue.enqueue({ id: String(index), labelImage: 'foto', retryCount: 0 })
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(maximum).toBeLessThanOrEqual(3)
    expect(drained).toBe(true)
  })

  it('não interrompe os demais itens quando um falha', async () => {
    const successes: string[] = []
    const reader: LabelReader = {
      async read(image) {
        if (image === 'erro') throw new Error('erro')
        return result
      },
    }
    const queue = new ScanQueue(reader, 3, {
      onItemSuccess: (itemId) => successes.push(itemId),
      onItemError: () => undefined,
    })
    queue.enqueue({ id: 'erro', labelImage: 'erro', retryCount: 0 })
    queue.enqueue({ id: 'ok', labelImage: 'ok', retryCount: 0 })
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(successes).toContain('ok')
  })

  it('cancela um item pendente', async () => {
    const started: string[] = []
    const reader: LabelReader = {
      async read() {
        await new Promise((resolve) => setTimeout(resolve, 10))
        return result
      },
    }
    const queue = new ScanQueue(reader, 1, {
      onItemStart: (itemId) => started.push(itemId),
    })
    queue.cancel('cancelado')
    queue.enqueue({ id: 'cancelado', labelImage: 'foto', retryCount: 0 })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(started).not.toContain('cancelado')
  })

  it('faz retry automático até o máximo de duas tentativas', async () => {
    let attempts = 0
    const reader: LabelReader = {
      async read() {
        attempts++
        throw new Error('falha temporária')
      },
    }
    const queue = new ScanQueue(reader, 1)
    queue.enqueue({ id: 'retry', labelImage: 'foto', retryCount: 0 })
    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(attempts).toBe(3)
  })
})
