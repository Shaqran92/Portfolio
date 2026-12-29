import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { projects } from '../src/content.js'
import { zones } from '../src/zones.js'
import { projectNotes } from '../src/notes.js'

test('Unique projects have evidence and local resources', () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, 12)
  for (const p of projects) {
    const html = projectNotes(p.id)
    assert.ok(!html.includes('undefined'))
    if (p.image) assert.ok(existsSync('public/' + p.image))
    for (const [, path] of html.matchAll(/href="(\/[^"]+)"/g)) assert.ok(existsSync('public' + path))
  }
})
test('Every chart has 24 complete nonnegative triples', () => {
  assert.equal(Object.keys(zones).length, 3)
  for (const values of Object.values(zones)) {
    assert.equal(values.length, 24)
    for (const row of values) {
      assert.equal(row.length, 3)
      assert.ok(row.every((n) => Number.isFinite(n) && n >= 0))
    }
  }
})
test('Recompute both test MAEs across unique zone/months', () => {
  const rows = readFileSync('public/citypulse-evaluation.csv', 'utf8').trim().split(/\r?\n/).slice(1)
  const seen = new Set()
  let hours = 0,
    model = 0,
    baseline = 0
  for (const row of rows) {
    const [zone, month, n, a, b] = row.split(',')
    assert.match(month, /^2025-1[12]$/)
    assert.ok(+a >= 0 && +b >= 0 && +n > 0)
    seen.add(zone + ':' + month)
    hours += +n
    model += +a
    baseline += +b
  }
  assert.equal(rows.length, 524)
  assert.equal(seen.size, 524)
  assert.equal(hours, 383306)
  assert.equal((model / hours).toFixed(2), '4.25')
  assert.equal((baseline / hours).toFixed(2), '6.82')
})
test('Resume and local media exist', () => {
  const page = readFileSync('index.html', 'utf8')
  for (const [, path] of page.matchAll(/(?:src|href)="(\/[^"]+)"/g))
    assert.ok(existsSync('public' + path) || existsSync('.' + path), path)
  assert.equal(readFileSync('public/resume.pdf').subarray(0, 5).toString(), '%PDF-')
})
