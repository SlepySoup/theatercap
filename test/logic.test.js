import assert from 'node:assert/strict'
import test from 'node:test'
import { MAX_LINES, appendLines, isStalled, readResults } from '../src/captions.js'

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

test('a frozen recognizer is noticed, sooner when it was asked to stop', () => {
  assert.equal(isStalled(5000, false), false)
  assert.equal(isStalled(10001, false), true)
  assert.equal(isStalled(2501, true), true)
})
