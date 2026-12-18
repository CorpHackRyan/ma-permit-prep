import { describe, expect, it } from 'vitest'
import { allCovered, sectionCovered } from './checklist'

describe('document checklist', () => {
  it('identity: one Option A document is enough', () => {
    expect(sectionCovered('identity', { 'us-passport': true })).toBe(true)
  })

  it('identity: Option B needs one from each column', () => {
    expect(sectionCovered('identity', { 'foreign-passport': true })).toBe(false)
    expect(sectionCovered('identity', { 'foreign-passport': true, 'foreign-license': true })).toBe(true)
  })

  it('ssn and residency need one item', () => {
    expect(sectionCovered('ssn', {})).toBe(false)
    expect(sectionCovered('ssn', { 'ssn-validates': true })).toBe(true)
    expect(sectionCovered('residency', { 'school-letter': true })).toBe(true)
    expect(sectionCovered('residency', { 'school-letter': false })).toBe(false)
  })

  it('is complete only when all three are covered', () => {
    expect(allCovered({ 'us-birth-cert': true, 'ssn-validates': true })).toBe(false)
    expect(allCovered({ 'us-birth-cert': true, 'ssn-validates': true, 'alt-residency-affidavit': true })).toBe(true)
  })
})
