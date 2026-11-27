import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contraste da paleta', () => {
  it('garante contraste normal em textos primários', () => {
    expect(contrastRatio('#FFFFFF', '#DF1F2D')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#FFFFFF', '#2B3784')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#3F3F3F', '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
  })

  it('documenta limites das cores claras usadas em destaque', () => {
    expect(contrastRatio('#FFFFFF', '#447BBE')).toBeLessThan(4.5)
    expect(contrastRatio('#FFFFFF', '#007FD7')).toBeLessThan(4.5)
  })
})
