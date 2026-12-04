import { describe, expect, it } from 'vitest'
import { parseLabel } from './parseLabel'

describe('parseLabel', () => {
  it.each([
    ['Destinatário: Ana Souza\nBloco A\nApartamento 101\nCEP 01001-000', 'Ana Souza', 'A', '101'],
    ['Remetente Marcos Lima\nPARA: Érica Almeida\nBloco B - 202', 'Érica Almeida', 'B', '202'],
    ['Destinatario: Bruno Oliveira | Apto 102 | Bloco A', 'Bruno Oliveira', 'A', '102'],
    ['PARA\nPaula Nogueira\nApartamento: 302\nBloco C', 'Paula Nogueira', 'C', '302'],
    ['Destinatário Rafael Costa\nBloco C\nApto. 303\nCorreios BR123456789BR', 'Rafael Costa', 'C', '303'],
  ])('extrai os dados do destinatário em %s', (text, nome, bloco, apartamento) => {
    const result = parseLabel(text)
    expect(result.nome).toBe(nome)
    expect(result.bloco).toBe(bloco)
    expect(result.apartamento).toBe(apartamento)
  })

  it('ignora dados úteis do remetente', () => {
    const result = parseLabel('Remetente: Ana Souza\nDestinatário: Sônia Ribeiro\nBloco D\nApartamento 401')
    expect(result.nome).toContain('Sônia Ribeiro')
  })

  it('extrai torre e apartamento da etiqueta', () => {
    const result = parseLabel(
      'Destinatário: Ana Souza\nTorre Norte\nApartamento 101',
    )
    expect(result.torre).toBe('NORTE')
    expect(result.bloco).toBeUndefined()
    expect(result.apartamento).toBe('101')
  })

  it('extrai apartamento em endereço compacto de torre', () => {
    const result = parseLabel('Para: Ana Souza\nTorre B - 202')
    expect(result.torre).toBe('B')
    expect(result.apartamento).toBe('202')
  })

  it.each([
    ['Destinatário: Ana Souza\nBC. A\nAPT 201', 'A', undefined, '201'],
    ['Para: Ana Souza\nBlc A\nAP. 201', 'A', undefined, '201'],
    ['Destinatário: Ana Souza\nTR B\nAPT. 202', undefined, 'B', '202'],
    ['Para: Ana Souza\nB: A\nAP 203', 'A', undefined, '203'],
    ['Para: Ana Souza\nB 205', 'B', undefined, '205'],
    ['Para: Ana Souza\nT 204', undefined, 'T', '204'],
  ])(
    'reconhece abreviações de endereço em %s',
    (text, bloco, torre, apartamento) => {
      const result = parseLabel(text)
      expect(result.bloco).toBe(bloco)
      expect(result.torre).toBe(torre)
      expect(result.apartamento).toBe(apartamento)
    },
  )

  it('retorna objeto vazio sem dados úteis', () => {
    expect(parseLabel('nota sem endereço')).toEqual({})
  })
})
