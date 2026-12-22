import { isChunkLoadError } from './reportError'

describe('isChunkLoadError', () => {
  it.each([
    new TypeError('Failed to fetch dynamically imported module: http://localhost/assets/Page.js'),
    new TypeError('Importing a module script failed.'),
    Object.assign(new Error('Loading chunk 3 failed'), { name: 'ChunkLoadError' }),
  ])('recognises a failed page download: %s', (error) => {
    expect(isChunkLoadError(error)).toBe(true)
  })

  it.each([new Error('Cannot read properties of undefined'), 'Failed to fetch dynamically imported module', null])(
    'does not mistake other errors: %s',
    (error) => {
      expect(isChunkLoadError(error)).toBe(false)
    },
  )
})
