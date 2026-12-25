import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculate, displayValue } from '../app/measurements.ts'
import { defaults, readSettings, maxValue, fit, themes } from '../app/model.ts'

test('typed arithmetic and mixed units are converted into millimetres',()=>{
  for(const [formula,expected] of [
    ['20/2 cm',100],['20cm / 2',100],['(2 + 3) * 2 cm',100],
    ['1in + 5 mm',30.4],['1/2"',12.7],['96px',25.4],['72pt',25.4],
    ['6pc',25.4],['2 × (3 + 4) ÷ 2',7],['5 + -1',4],['.5cm',5],
  ]) assert.equal(calculate(formula,'mm'),expected)
  assert.equal(calculate('10','cm'),100)
  assert.equal(calculate('200/2 %','%'),100)
  assert.equal(displayValue(100,'cm'),10)
})

test('existing drafts receive the default line weight and preserve typed values',()=>{
  const old={...defaults}
  delete old.artWeight
  assert.equal(readSettings(old).artWeight,.32)
  const value=calculate('0.75 pt','mm')
  assert.equal(readSettings({...old,artWeight:value}).artWeight,value)
  assert.equal(readSettings({...old,artWeight:0}).artWeight,.18)
  assert.equal(readSettings({...old,artWeight:1}).artWeight,.55)
})

test('invalid or incompatible expressions are rejected',()=>{
  for(const expr of ['1/0','(5+2','2**3','foo()', '2mm*3mm', '2 %', '', '2e10', '3cm;4', '8.3.2', '12+']) {
    assert.throws(()=>calculate(expr,'mm'))
  }
  assert.throws(()=>calculate('20 cm','%'))
})

test('settings preserve all themes, margins and the registration session',()=>{
  assert.ok(themes.length>=10)
  for(const theme of themes){
    const draft=readSettings({...defaults,theme,academicYear:'2025–26',leftMargin:100,lengthUnit:'cm'})
    assert.equal(draft.academicYear,'2025–2026')
    assert.equal(draft.theme,theme)
    assert.equal(draft.leftMargin,100)
    assert.equal(draft.lengthUnit,'cm')
    assert.equal(maxValue('rightMargin',draft),40)
    assert.ok(fit(draft)<1)
  }
  assert.throws(()=>readSettings({...defaults,leftMargin:100,rightMargin:100}))
})
