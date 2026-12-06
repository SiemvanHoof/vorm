import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../logic/exercises'
import { MAPPED_MUSCLES } from './MuscleMap'

describe('spierkaart', () => {
  it('elke spier die in een oefening voorkomt staat op de kaart', () => {
    const used = new Set(EXERCISES.flatMap((e) => [...e.primary, ...e.secondary]))
    expect([...used].filter((m) => !MAPPED_MUSCLES.includes(m))).toEqual([])
  })
})
