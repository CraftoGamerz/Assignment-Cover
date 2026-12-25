import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { defaults, makeCovers, readSettings, readSubjects, semesters } from '../app/model.ts'

test('all published catalogs parse and preserve unique paper codes', () => {
  for (const n of semesters) {
    const file = new URL(`../public/timetables/semester-${n}.json`, import.meta.url)
    const { subjects } = JSON.parse(readFileSync(file, 'utf8'))
    const catalog = readSubjects(subjects, true)
    assert.equal(catalog.length, subjects.length)
  }
  assert.throws(() => readSubjects([{ label: ' ' }], true))
})

test('old drafts gain empty registration and local semester fields', () => {
  const restored = readSettings({ subjects: [], assignments: [1], leftMargin: 1, names: 'Student' })
  assert.equal(restored.names, 'Student')
  assert.equal(restored.registrations, '')
  assert.equal(restored.leftMargin, 26.4)
  assert.deepEqual(restored.selections, {})
  assert.equal(makeCovers(restored).length, 0)
  assert.throws(() => readSettings({ ...defaults, accent: 'invalid' }))
})

test('grouping preserves student fields and subject combinations', () => {
  const draft = {
    ...defaults, names: 'One, Two', groups: '1,2', sections: 'A', registrations: 'R1,R2',
    subjects: readSubjects([{label:'Physics',code:'P'}, {label:'Math',code:'M'}], true)
  }
  const covers = makeCovers(draft)
  assert.equal(covers.length, 8)
  assert.equal(covers[4].registration, 'R2')
  const byPaper = makeCovers({...draft, sortMode:'subject'})
  assert.deepEqual(byPaper.slice(0,2).map(c=>c.group), ['1','2'])
  assert.ok(byPaper.every(c=>c.section==='A'))
  assert.equal(byPaper[2].assignment, 2)
  assert.equal(byPaper[4].subject.code, 'M')
})
