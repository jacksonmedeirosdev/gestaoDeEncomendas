import type { ExtractedLabelFields } from '../../../types'

function cleanLine(value: string): string {
  return value.replace(/^\s*(?:nome|destinatário|destinatario|para|sr\.?|sra\.?)\s*(?::|-)?\s*/i, '').trim()
}

export function parseLabel(rawText: string): ExtractedLabelFields {
  if (!rawText.trim()) return {}

  const normalized = rawText
    .replace(/\r/g, '')
    .replace(/[|]/g, '\n')
  const lines = normalized.split('\n').map((line) => line.trim()).filter(Boolean)

  const lower = normalized.toLowerCase()
  const destinationMarkers = ['destinatário', 'destinatario', 'para:', 'para ']
  let destinationText = normalized
  for (const marker of destinationMarkers) {
    const index = lower.indexOf(marker)
    if (index >= 0) {
      destinationText = normalized.slice(index)
      break
    }
  }

  const fields: ExtractedLabelFields = {}
  const locationMatch = destinationText.match(
    /\b(bloco|blc|blk|bc|torre|torr?|tr)\s*(?:[:.-]\s*)?([A-ZÀ-ÖØ-Þ0-9]+)/i,
  )
  if (locationMatch) {
    const locationValue = locationMatch[2].toUpperCase()
    if (
      ['torre', 'torr', 'tor', 'tr'].includes(locationMatch[1].toLowerCase())
    ) {
      fields.torre = locationValue
    } else {
      fields.bloco = locationValue
    }
  } else {
    const shortLocationMatch = destinationText.match(
      /(?:^|\n)\s*([BT])\s*(?:(?:[:.-]\s*)|(?:\s+))(?:(\d{1,5})|([A-ZÀ-ÖØ-Þ]))\s*(?=$|\n)/im,
    )
    if (shortLocationMatch) {
      const locationType = shortLocationMatch[1].toUpperCase()
      if (locationType === 'T') {
        fields.torre = locationType
      } else {
        fields.bloco = locationType
      }

      if (shortLocationMatch[2]) {
        fields.apartamento = shortLocationMatch[2]
      } else if (shortLocationMatch[3]) {
        if (locationType === 'T') {
          fields.torre = shortLocationMatch[3].toUpperCase()
        } else {
          fields.bloco = shortLocationMatch[3].toUpperCase()
        }
      }
    } else {
      const standaloneLocationMatch = destinationText.match(
        /(?:^|\n)\s*([BT])\.?\s*(?=$|\n)/im,
      )
      if (standaloneLocationMatch?.[1].toUpperCase() === 'T') {
        fields.torre = 'T'
      } else if (standaloneLocationMatch) {
        fields.bloco = 'B'
      }
    }
  }

  const aptoMatch = destinationText.match(
    /\b(?:apartamento|apto|apt|ap)\s*\.?\s*(?::|-)?\s*([0-9]{1,5})/i,
  )
  const inlineAptoMatch = destinationText.match(
    /\b(?:bloco|blc|blk|bc|torre|torr?|tr)\s*[A-Z0-9]+\s*[-]\s*(\d{1,5})/i,
  )
  if (aptoMatch) fields.apartamento = aptoMatch[1]
  else if (inlineAptoMatch) fields.apartamento = inlineAptoMatch[1]

  const cepMatch = destinationText.match(/\b(?:CEP\s*(?::|-)?\s*)?(\d{5}-?\d{3})\b/i)
  if (cepMatch) fields.cep = cepMatch[1].replace('-', '')

  const destinationLines = destinationText.split('\n').slice(0, 8)
  const nomeLine = destinationLines.find((line) =>
    /(?:destinatário|destinatario|para|nome)/i.test(line),
  ) ?? destinationLines.find((line, index) =>
    index > 0 && /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'-]{3,}$/.test(line),
  )
  if (nomeLine) {
    const extractedName = cleanLine(nomeLine)
    const markerOnly =
      !extractedName ||
      /^(?:destinatário|destinatario|para|nome)$/i.test(extractedName)
    fields.nome = markerOnly
      ? destinationLines.find((line) =>
        /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'-]{3,}$/.test(line) &&
        !/\b(?:bloco|torre|apartamento|apto|apt|cep|destinatário|destinatario|para|nome)\b/i.test(line),
      )
      : extractedName
  }

  const trackingMatch = normalized.match(/\b(?:cód(?:igo)?(?:\.|:)?\s*(?:de)?\s*rastreio|tracking|pedido)\s*(?::|-)?\s*([A-Z0-9-]{6,})/i)
  if (trackingMatch) fields.trackingCode = trackingMatch[1]

  if (!trackingMatch) {
    const genericCode = normalized.match(/\b(?:BR|LX|RR)[A-Z0-9]{7,15}\b/i)
    if (genericCode) fields.trackingCode = genericCode[0]
  }

  const carrier = normalized.match(/\b(correios|correios se|jadlog|loggi|total express|magalu|mercado livre|shopee|amazon)\b/i)
  if (carrier) fields.transportadora = carrier[1]

  void lines
  return fields
}
