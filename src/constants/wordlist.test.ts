import { fail } from 'assert'

import { VALID_GUESSES } from './validGuesses'
import { WORDS } from './wordlist'

describe('wordlist', () => {
  test('words are unique', () => {
    const uniqueWords = Array.from(new Set(WORDS))

    expect(WORDS.length).toEqual(uniqueWords.length)

    if (uniqueWords.length !== WORDS.length) {
      uniqueWords.forEach((w) => {
        const ww = WORDS.filter((x) => x === w)
        if (ww.length > 1) {
          fail(`The word ${w} is not unique.`)
        }
      })
    }
  })

  test('words are strictly 5 lowercase letters a-z and included in valid guesses', () => {
    const validSet = new Set(VALID_GUESSES)
    WORDS.forEach((w) => {
      expect(w).toMatch(/^[a-z]{5}$/)
      expect(validSet.has(w)).toBe(true)
    })
  })
})
