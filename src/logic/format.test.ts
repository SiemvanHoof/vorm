import { describe, expect, it } from 'vitest'
import { formatDuration, formatNumber } from './format'

describe('formatDuration', () => {
  it('toont minuten en seconden', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(95)).toBe('1:35')
  })
  it('toont uren als het langer dan een uur is', () => {
    expect(formatDuration(3725)).toBe('1:02:05')
  })
  it('wordt nooit negatief', () => {
    expect(formatDuration(-5)).toBe('0:00')
  })
})

describe('formatNumber', () => {
  it('gebruikt een komma', () => {
    expect(formatNumber(72.5, 1)).toBe('72,5')
  })
})
