import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import { expect, test } from 'vitest'
import manifest from '../../contracts/manifest.schema.json'
import observation from '../../contracts/observation.schema.json'

const ajv = addFormats(new Ajv())
const validRow = ajv.compile(observation)
const validManifest = ajv.compile(manifest)
const row = {
  region:'r1', month:'2020-01', metric:'tws', unit:'mm', value:0,
  area_fraction:1, well_count:null, quality:'ok', source:'demo'
}

test('observations enforce dates, metric units and explicit gaps', () => {
  expect(validRow(row)).toBe(true)
  expect(validRow({...row, quality:'missing', value:null})).toBe(true)
  for (const change of [{unit:'kg'}, {unit:'m'}, {month:'2020-13'}, {month:'20-1'},
    {quality:'missing'}, {value:null}, {area_fraction:2}]) {
    expect(validRow({...row, ...change})).toBe(false)
  }
})

test('release dates and declared units are validated', () => {
  const hash = 'a'.repeat(64)
  const tws = {name:'Storage', baseline:'Reference', unit:'mm'}
  const sample = {
    schema:1, release:'demo', demo:true, created:'2023-01-01T00:00:00Z',
    start:'2020-01', end:'2022-12', refresh:null, regions:['r1'],
    metrics:{tws}, sources:{demo:'Synthetic'}, quality_rules:'No gaps',
    files:{'regions.geojson':hash, 'series/r1.json':hash}
  }
  expect(validManifest(sample)).toBe(true)
  for (const change of [{start:'2020-00'}, {created:'2023-02-30T00:00:00Z'},
    {metrics:{tws:{...tws, unit:'kg'}}}]) {
    expect(validManifest({...sample, ...change})).toBe(false)
  }
})
