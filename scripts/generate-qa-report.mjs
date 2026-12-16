import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { cases } from '../tests/gakkai-mvp.cases.js'

const resultPath = new URL('../test-results/playwright-results.json', import.meta.url)
const reportDirectory = new URL('../reports/', import.meta.url)
const results = JSON.parse(await readFile(resultPath, 'utf8'))
const resultsById = new Map()

function collectSpecs(suites = []) {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) {
      const id = spec.title.match(/^(TC-[A-Z]+-\d+)/)?.[1]
      if (id) resultsById.set(id, spec.tests?.[0])
    }
    collectSpecs(suite.suites)
  }
}

function statusFor(test) {
  if (!test) return '미실행'
  if (test.status === 'skipped') return '차단'
  if (test.status === 'unexpected' || test.status === 'failed') return '실패'
  return '통과'
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function toCsv(rows) {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`
}

collectSpecs(results.suites)

const detailedRows = [
  [
    '테스트 케이스 ID',
    '요구사항 ID',
    '테스트 항목',
    '기대 결과',
    '실행 상태',
    '실제 결과',
    '결함 / 비고',
    '우선순위',
  ],
]

for (const testCase of cases) {
  const status = statusFor(resultsById.get(testCase.id))
  detailedRows.push([
    testCase.id,
    testCase.requirementId,
    testCase.name,
    testCase.expected,
    status,
    testCase.actual,
    testCase.note,
    testCase.priority,
  ])
}

const requirementOrder = [
  'COMMON-001',
  'COMMON-002',
  'COMMON-003',
  'COMMON-004',
  'DATA-001',
  'DETAIL-001',
  'DETAIL-002',
  'DETAIL-003',
  'DETAIL-004',
  'DETAIL-005',
  'WISH-001',
  'WISH-002',
  'WISH-003',
  'WISH-004',
  'LIST-001',
  'LIST-002',
  'LIST-003',
  'LIST-004',
  'LIST-005',
  'UI-001',
]
const summaryRows = [
  ['요구사항 ID', '테스트 케이스 수', '통과', '실패', '미실행', '차단'],
]

for (const requirementId of requirementOrder) {
  const requirementCases = cases.filter(
    (testCase) => testCase.requirementId === requirementId,
  )
  const counts = { 통과: 0, 실패: 0, 미실행: 0, 차단: 0 }

  for (const testCase of requirementCases) {
    counts[statusFor(resultsById.get(testCase.id))] += 1
  }

  summaryRows.push([
    requirementId,
    requirementCases.length,
    counts['통과'],
    counts['실패'],
    counts['미실행'],
    counts['차단'],
  ])
}

await mkdir(reportDirectory, { recursive: true })
await writeFile(
  new URL('gakkai-mvp-test-cases.csv', reportDirectory),
  toCsv(detailedRows),
)
await writeFile(
  new URL('gakkai-mvp-requirements-summary.csv', reportDirectory),
  toCsv(summaryRows),
)

console.log(`Generated ${cases.length} case results in reports/`)
