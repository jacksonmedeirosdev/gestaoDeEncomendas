import { describe, expect, it } from 'vitest'
import { imagePreprocess } from './imagePreprocess'

describe('imagePreprocess', () => {
  it('rejeita entrada vazia com INVALID_IMAGE', async () => {
    await expect(imagePreprocess(new Blob([]))).rejects.toMatchObject({
      code: 'INVALID_IMAGE',
    })
  })
})
