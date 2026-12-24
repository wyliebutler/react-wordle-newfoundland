import { WORD_DEFINITIONS, getWordDefinition } from './definitions'
import { WORDS } from './wordlist'

describe('Newfoundland dictionary definitions', () => {
  test('every word in WORDS has a clean, non-empty definition', () => {
    WORDS.forEach((word) => {
      const entry = getWordDefinition(word)
      expect(entry).toBeDefined()
      expect(entry!.definition.length).toBeGreaterThanOrEqual(10)
      expect(entry!.definition).not.toMatch(/[\{\}\[\]\|<>]/)
    })
    expect(Object.keys(WORD_DEFINITIONS).length).toEqual(WORDS.length)
  })
})
