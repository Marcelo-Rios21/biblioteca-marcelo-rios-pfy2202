import {
  describe,
  expect,
  test,
} from '@jest/globals'

import { formatDate } from '../../src/utils/formatDate.js'

describe('Formateador de fechas', () => {
  test('convierte fechas ISO al formato chileno', () => {
    expect(
      formatDate('2026-12-05'),
    ).toBe('05/12/2026')
  })

  test('indica una devolución pendiente', () => {
    expect(
      formatDate(null),
    ).toBe('Pendiente')
  })
})