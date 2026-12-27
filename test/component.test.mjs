import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const load = path => readFileSync(new URL('../component/' + path, import.meta.url), 'utf8')
const manifest = JSON.parse(load('component.json'))
const connector = JSON.parse(load(manifest.connectors[0].entry))
const view = JSON.parse(load(manifest.views[0].entry))
const widget = JSON.parse(load(manifest.widgets[0].entry))

test('Reviewed public operations have no connection, free URL, write or automation path', () => {
  assert.equal(manifest.id, 'company-research')
  assert.equal(manifest.minAidesVersion, '0.8.6')
  assert.equal(connector.connections, undefined)
  assert.equal(connector.operations.length, 5)
  for (const op of connector.operations) {
    assert.deepEqual(op.execution, {adapter:'host', version:1, capability:'service', action:'read', profile:{id:'sec'}})
    assert.deepEqual(op.effects, ['read', 'outbound'])
    assert.deepEqual(op.availability, op.id === 'latest' ? ['widget'] : ['view', 'agent'])
    assert.deepEqual(op.resources, op.id === 'latest' ? ['issuer'] : undefined)
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    assert.doesNotMatch(JSON.stringify(op.input), /token|secret|url|header|email|http:|https:/i)
  }
})

test('Search remains explicit. Widget has no alternate CIK and returns to research.', () => {
  assert.deepEqual(view.dataSources, [])
  assert.deepEqual(view.actions.map(a => a.id), ['search','filings','compare','review'])
  for (const a of view.actions) {
    assert.equal(a.operation,a.id)
    assert.ok(view.layout.find(n => n.type === 'button' && n.action === a.id))
    assert.ok(view.layout.find(n => n.type === 'result' && n.action === a.id && n.fields.includes('status')))
    for (const value of Object.values(a.input)) assert.ok(Object.hasOwn(view.state, value.slice(7)))
  }
  assert.equal(widget.target, 'research')
  assert.deepEqual(widget.actions, [])
  assert.deepEqual(widget.dataSources.map(s=>[s.operation,s.input]), [['latest',{}]])
  assert.equal(widget.refresh, undefined)
})

test('Each comparison result retains exact amounts and per-cell provenance for the local export', () => {
  const result = view.layout.find(n => n.action === 'compare' && n.itemsKey === 'facts')
  const compare = connector.operations.find(op => op.id === 'compare')
  const row = compare.output.properties.facts.items
  assert.equal(row.properties.value.type,'string')
  assert.equal(row.properties.value.format,'decimal')
  assert.equal(row.required.includes('value'),false)
  for (const k of ['year','metric','unit','value','taxonomy','tag','start','end','fy','fp','form','filed','accession','url','cik','basis','status','retrieved']) {
    assert.ok(result.fields.includes(k),k)
    assert.ok(row.properties[k],k)
  }
  assert.deepEqual(compare.input.properties.metric.enum, ['all','revenue','income','research','assets'])
  assert.deepEqual(compare.input.properties.basis.enum, ['latest','original'])
  const skill = load(manifest.skills[0].entry)
  assert.match(skill,/Never offer personalized investment advice/)
  assert.match(skill,/Never send holdings/)
  assert.match(skill,/Never equate another tag/)
})

test('English and Simplified Chinese cover every native label without translating action parameters', () => {
  const en = JSON.parse(load('locales/en.json'))
  const zh = JSON.parse(load('locales/zh-Hans.json'))
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for (const [,key] of JSON.stringify([view,widget]).matchAll(/@l10n:([a-zA-Z0-9._-]+)/g)) {
    assert.ok(en[key]?.trim() && zh[key]?.trim(), key)
  }
  assert.equal(en['component.name'],manifest.name)
  assert.match(zh['connector.sec.resourceHint'],/CIK/)
  assert.match(en.states,/contactRequired/)
  for (const picker of view.layout.filter(n=>n.type==='picker')) {
    assert.equal(picker.options.length,picker.optionLabels.length)
    assert.ok(picker.options.includes(view.state[picker.id]))
  }
})

test('Latest filing preview keeps a single synthetic issuer and form across sizes and languages', () => {
  assert.equal(widget.size, 'medium')
  const { version, variants, sample } = widget.widgetPresentation
  assert.equal(version, 1)
  assert.deepEqual(variants, {small:{maxRows:1}, medium:{maxRows:3}, large:{maxRows:6}})
  assert.equal(sample.rows.length, 4)
  for (const language of ['en', 'zh-Hans']) {
    const locale = JSON.parse(load('locales/' + language + '.json'))
    const rows = sample.rows.map(row => Object.fromEntries(Object.entries(row).map(([field, ref]) => {
      assert.match(ref, /^@l10n:widget\.latest\.sample\./)
      return [field, locale[ref.slice(6)]]
    })))
    assert.equal(rows[0].title, language === 'en' ? 'Demo Mills' : '示例纺织')
    assert.equal(rows[0].value, '10-Q')
    assert.equal(rows[1].value, '2026-11-05')
    assert.equal(rows[2].value, '0000000000')
    assert.equal(rows[3].value, '14:35 UTC')
  }
})
