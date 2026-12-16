import { describe, expect, it } from 'vitest'
import { guessAisle } from './aisles'

describe('guessAisle', () => {
  it('rozpoznaje typowe produkty', () => {
    expect(guessAisle('Cebula czerwona')).toBe('warzywa')
    expect(guessAisle('pierś z kurczaka')).toBe('mieso')
    expect(guessAisle('jogurt naturalny')).toBe('nabial')
    expect(guessAisle('mleczko kokosowe')).toBe('konserwy')
    expect(guessAisle('pomidory krojone w puszce')).toBe('konserwy')
    expect(guessAisle('makaron penne')).toBe('suche')
    expect(guessAisle('oliwa z oliwek')).toBe('przyprawy')
    expect(guessAisle('tortille pszenne')).toBe('pieczywo')
    expect(guessAisle('papier do pieczenia')).toBe('inne')
  })
})
