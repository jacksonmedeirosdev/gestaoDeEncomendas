import { describe, expect, it } from 'vitest'
import type { Package } from '../../../types'
import { createGroupedNotifications } from './notificationService'

const packageItem = (id: string, residentId: string): Package => ({
  id,
  residentId,
  status: 'pendente',
  labelImage: 'label',
  packageImage: 'package',
  rawText: '',
  receivedAt: '2026-11-26T12:00:00.000Z',
  batchId: 'batch-1',
})

describe('notificationService', () => {
  it('agrupa várias encomendas do mesmo morador em uma notificação', () => {
    const notifications = createGroupedNotifications(
      [
        packageItem('1', 'resident-1'),
        packageItem('2', 'resident-1'),
        packageItem('3', 'resident-1'),
      ],
      '2026-11-26T12:00:00.000Z',
    )

    expect(notifications).toHaveLength(1)
    expect(notifications[0].mensagem).toContain('3 encomendas')
    expect(notifications[0].packageIds).toHaveLength(3)
  })

  it('não cria notificação sem pacotes confirmados', () => {
    expect(createGroupedNotifications([], '2026-11-26T12:00:00.000Z')).toEqual([])
  })
})
