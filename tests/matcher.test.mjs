import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluate, sample, checklist} from '../src/matcher.js'

const now = Date.parse('2026-12-01')
const match = (code, changes) => evaluate({...sample, ...changes}, now).find(item => item.code === code)

test('39 distinct tracks include secure destination URLs', () => {
  const rows = evaluate(sample, now)
  assert.equal(new Set(rows.map(row => row.code)).size, 39)
  for (const row of rows) assert.equal(new URL(row.url).protocol, 'https:')
})
test('minimum score, missing evidence and invalid input', () => {
  assert.equal(match('TATA_PANKH', {score:'60'}).status, 0)
  assert.equal(match('TATA_PANKH', {score:'59.99'}).status, 2)
  assert.equal(match('TATA_PANKH', {score:''}).status, 1)
  assert.throws(() => evaluate({score:'101'}))
})
test('concessions retain manual review and category deadlines', () => {
  assert.equal(match('SBI_UG', {score:'66',category:'SC'}).status, 1)
  assert.equal(match('SBI_UG', {score:'66',category:'General',disability:'No'}).status, 2)
  assert.equal(match('KA_SSP', {category:'SC'}).date.slice(0,10),'2027-01-31')
})
test('plans ignore closed and ineligible tracks', () => {
  const row = match('TATA_PANKH', {})
  const plan = checklist([{...row,closed:true},{...row,status:2}],now)
  assert.equal(plan.docs.size,0)
  assert.equal(plan.events.length,0)
})
