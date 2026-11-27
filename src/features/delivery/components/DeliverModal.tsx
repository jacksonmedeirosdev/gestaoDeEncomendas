import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'

interface DeliverModalProps {
  open: boolean
  count: number
  onClose: () => void
  onConfirm: (deliveredTo?: string) => void
}

export function DeliverModal({
  open,
  count,
  onClose,
  onConfirm,
}: DeliverModalProps) {
  const [deliveredTo, setDeliveredTo] = useState('')

  return (
    <Modal open={open} title="Registrar entrega" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-text">
          Confirme a retirada de {count}{' '}
          {count === 1 ? 'encomenda' : 'encomendas'}.
        </p>
        <Input
          label="Quem retirou (opcional)"
          value={deliveredTo}
          onChange={(event) => setDeliveredTo(event.target.value)}
          placeholder="Nome de quem retirou"
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onConfirm(deliveredTo)
              setDeliveredTo('')
            }}
          >
            Confirmar entrega
          </Button>
        </div>
      </div>
    </Modal>
  )
}
