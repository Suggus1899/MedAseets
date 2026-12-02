import { test } from '@japa/runner'
import { sanitizePresence } from '#services/presence'

test.group('sanitizePresence', () => {
  test('acepta un estado válido', ({ assert }) => {
    const result = sanitizePresence({
      cursor: { x: 120.5, y: -40 },
      selectedNodeId: 'abc123',
      editingNodeId: 'root-1',
    })
    assert.deepEqual(result, {
      cursor: { x: 120.5, y: -40 },
      selectedNodeId: 'abc123',
      editingNodeId: 'root-1',
    })
  })

  test('descarta entradas que no son un objeto', ({ assert }) => {
    const empty = { cursor: null, selectedNodeId: null, editingNodeId: null }
    assert.deepEqual(sanitizePresence(null), empty)
    assert.deepEqual(sanitizePresence('hola'), empty)
    assert.deepEqual(sanitizePresence(42), empty)
  })

  test('rechaza coordenadas no finitas o que no son números', ({ assert }) => {
    assert.isNull(sanitizePresence({ cursor: { x: Number.NaN, y: 1 } }).cursor)
    assert.isNull(sanitizePresence({ cursor: { x: Infinity, y: 1 } }).cursor)
    assert.isNull(sanitizePresence({ cursor: { x: '5', y: 1 } }).cursor)
    assert.isNull(sanitizePresence({ cursor: { x: 1 } }).cursor)
  })

  test('limita las coordenadas a un rango razonable', ({ assert }) => {
    const { cursor } = sanitizePresence({ cursor: { x: 9e12, y: -9e12 } })
    assert.deepEqual(cursor, { x: 1_000_000, y: -1_000_000 })
  })

  test('rechaza ids de nodo con formato no válido o demasiado largos', ({ assert }) => {
    assert.isNull(sanitizePresence({ selectedNodeId: '<script>' }).selectedNodeId)
    assert.isNull(sanitizePresence({ editingNodeId: 'a'.repeat(65) }).editingNodeId)
    assert.isNull(sanitizePresence({ editingNodeId: 123 }).editingNodeId)
    assert.equal(sanitizePresence({ editingNodeId: 'a'.repeat(64) }).editingNodeId, 'a'.repeat(64))
  })
})
