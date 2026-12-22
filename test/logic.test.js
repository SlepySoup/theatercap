import assert from 'node:assert/strict'
import test from 'node:test'
import { MAX_LINES, appendLines, readResults, stallLimit, tail, wasReset } from '../src/captions.js'

const result = (transcript, isFinal) => Object.assign([{ transcript }], { isFinal })

test('splits finished sentences from words in progress', () => {
  assert.deepEqual(readResults([result(' Hello there.', true), result('how are', false), result(' you', false)], false), {
    finals: ['Hello there.'],
    interim: 'how are you',
  })
})

test('Android growing duplicates collapse, other platforms keep repeats', () => {
  const grown = [result('where', true), result('where are', true), result('Where are you?', true), result('whereabouts', true)]
  assert.deepEqual(readResults(grown, true).finals, ['Where are you?', 'whereabouts'])
  assert.deepEqual(readResults([result('No.', true), result('No.', true)], false).finals, ['No.', 'No.'])
})

test('a longer word is not mistaken for a longer copy', () => {
  assert.deepEqual(readResults([result('the', true), result('there', true)], true).finals, ['the', 'there'])
})

test('caption history stays short', () => {
  const lines = appendLines([], Array.from({ length: 20 }, (_, i) => `line ${i}`), 1)
  assert.equal(lines.length, MAX_LINES)
  assert.equal(lines.at(-1).text, 'line 19')
})

test('a sentence iOS drops is told apart from one it is still correcting', () => {
  assert.equal(wasReset('we have to leave before dawn', 'who is'), true)
  assert.equal(wasReset('we have to leave before dawn', 'who is standing over there now then'), true)
  assert.equal(wasReset('get out', 'now'), true)
  assert.equal(wasReset('we have to leave before dawn', ''), true)
  assert.equal(wasReset('we have to leave before dawn', 'We have to leave before dark'), false)
  assert.equal(wasReset('we have to leave before dawn', 'We have'), false)
})

test('an endless sentence is trimmed at a word and only now and then', () => {
  const words = 'word '.repeat(300).trim()
  assert.ok(tail(words).length >= 400 && tail(words).length <= 800)
  assert.ok(tail(words).startsWith('word '))
  assert.equal(tail('short one'), 'short one')
})

test('a working iPhone session is not restarted during a quiet scene', () => {
  assert.equal(stallLimit(true, true), 60000)
  assert.equal(stallLimit(true, false), 10000)
  assert.equal(stallLimit(false, true), 10000)
})
