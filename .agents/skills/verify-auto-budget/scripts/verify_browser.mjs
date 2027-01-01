#!/usr/bin/env node
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { allowanceCents, budgetMock, category, month, nextMonth, sessionToken } from './browser_fixtures.mjs'

const repo = await realpath(fileURLToPath(new URL('../../../../', import.meta.url)))
const frontend = join(repo, 'frontend')
const temp = await realpath(tmpdir())
assert(temp !== repo && !temp.startsWith(repo + sep), 'Use a temporary directory outside the repository')
const apiPrefix = '/__verify_api'
const assets = /^\/assets\/[\w.-]+\.(js|css)$/
const report = { feature: 'monthly-allowances', status: 'failed', actions: [], requests: [], blocked: 0, stubbedStylesheets: 0, pageErrors: 0 }

async function buildFrontend(work) {
  for (const entry of ['index.html', 'package.json', 'src', 'tsconfig.json', 'vite.config.ts']) {
    await cp(join(frontend, entry), join(work, entry), { recursive: true })
  }
  await symlink(await realpath(join(frontend, 'node_modules')), join(work, 'node_modules'), 'dir')
  await writeFile(join(work, 'user.npmrc'), '')
  await writeFile(join(work, 'global.npmrc'), '')
  execFileSync('npm', ['run', 'build'], {
    cwd: work,
    stdio: 'inherit',
    timeout: 60_000,
    env: {
      PATH: process.env.PATH,
      npm_config_userconfig: join(work, 'user.npmrc'),
      npm_config_globalconfig: join(work, 'global.npmrc'),
      npm_config_cache: join(work, 'npm-cache'),
      npm_config_offline: 'true',
      npm_config_update_notifier: 'false',
      VITE_API_URL: apiPrefix,
      VITE_COGNITO_DOMAIN: 'https://cognito.invalid',
      VITE_COGNITO_CLIENT_ID: 'synthetic',
    },
  })
}

async function launchStaticServer(work) {
  const server = createServer(async (req, res) => {
    const path = req.url ?? '/'
    if (req.method !== 'GET' || !(path === '/' || assets.test(path))) {
      res.writeHead(404).end()
      return
    }
    const name = path === '/' ? 'index.html' : path.slice(1)
    const type = path === '/' ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : 'text/css'
    try {
      const body = await readFile(join(work, 'dist', name))
      res.writeHead(200, { 'Content-Type': type }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return server
}

async function drive(browser, origin, evidence) {
  const context = await browser.newContext({ serviceWorkers: 'block', timezoneId: 'America/New_York' })
  const mock = budgetMock()
  report.requests = mock.requests

  await context.routeWebSocket('**/*', async socket => {
    report.blocked++
    await socket.close()
  })
  await context.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const local = url.origin === origin
    const path = url.pathname
    if (local && method === 'GET' && !url.search && (path === '/' || assets.test(path))) {
      await route.continue()
      return
    }
    if (url.origin === 'https://fonts.googleapis.com' && path === '/css2' && request.resourceType() === 'stylesheet') {
      report.stubbedStylesheets++
      await route.fulfill({ status: 200, contentType: 'text/css', body: '' })
      return
    }
    if (local && path.startsWith(apiPrefix + '/') && request.headers().authorization === `Bearer ${sessionToken}`) {
      const apiPath = path.slice(apiPrefix.length)
      const response = mock.respond(method, apiPath, request.postDataJSON())
      if (response) {
        const status = response.status ?? 200
        mock.requests.push({ method, path: apiPath + url.search, status })
        await route.fulfill({ status, json: response.json })
        return
      }
    }
    report.blocked++
    await route.abort()
  })
  await context.addInitScript(({ origin, sessionToken }) => {
    if (location.origin === origin) {
      sessionStorage.setItem('auto-budget-access-token', JSON.stringify({
        token: sessionToken,
        expires: Date.now() + 60 * 60 * 1000,
      }))
    }
  }, { origin, sessionToken })

  const page = await context.newPage()
  page.on('pageerror', () => { report.pageErrors++ })
  page.setDefaultTimeout(8_000)
  await page.clock.setFixedTime(new Date('2026-12-15T17:00:00Z'))
  await page.goto(origin, { timeout: 10_000 })
  await page.getByText('Household connected', { exact: true }).waitFor()

  const budget = page.getByRole('region', { name: 'Monthly budget' })
  const amount = budget.getByLabel(`${category.name} ($)`, { exact: true })
  const monthInput = budget.getByLabel('Month', { exact: true })
  assert.equal(await monthInput.inputValue(), month)
  await budget.getByLabel('New category').fill(category.name)
  await budget.getByRole('button', { name: 'Add category' }).click()
  await budget.getByRole('status').getByText('Category added.', { exact: true }).waitFor()
  report.actions.push({ action: 'created category', category: category.name })

  await amount.fill('50.05')
  await budget.getByRole('button', { name: 'Save allowances' }).click()
  await budget.getByRole('status').getByText('Monthly allowances saved.', { exact: true }).waitFor()
  assert.deepEqual(mock.budgets.get(`/v1/budgets/${month}`), { [category.id]: allowanceCents })
  report.actions.push({ action: 'saved allowance', month, cents: allowanceCents })
  await budget.screenshot({ path: join(evidence, 'saved.png') })

  const beforeReload = mock.requests.length
  await page.reload()
  await amount.and(budget.locator('input[value="50.05"]')).waitFor()
  assert(mock.requests.slice(beforeReload).some(request => request.method === 'GET' &&
    request.path === `/v1/budgets/${month}` && request.status === 200))
  report.actions.push({ action: 'reloaded saved allowance', month, displayed: await amount.inputValue() })
  await budget.screenshot({ path: join(evidence, 'reloaded.png') })
  await writeFile(join(evidence, 'reloaded.aria.txt'), await budget.ariaSnapshot())

  await monthInput.fill(nextMonth)
  await amount.and(budget.locator('input[value=""]')).waitFor()
  assert(mock.requests.some(request => request.method === 'GET' &&
    request.path === `/v1/budgets/${nextMonth}` && request.status === 200))
  assert.equal(mock.budgets.has(`/v1/budgets/${nextMonth}`), false)
  report.actions.push({ action: 'checked next month', month: nextMonth, displayed: await amount.inputValue() })
  assert.equal(report.blocked, 0, 'The browser attempted a request outside the verification allowlist')
  assert.equal(report.pageErrors, 0, 'The dashboard raised an uncaught error')
  await context.close()
}

const evidence = await mkdtemp(join(temp, 'auto-budget-evidence-'))
const work = await mkdtemp(join(temp, 'auto-budget-ui-'))
console.log(`Synthetic evidence: ${evidence}`)

try {
  await buildFrontend(work)
  const server = await launchStaticServer(work)
  try {
    const origin = `http://127.0.0.1:${server.address().port}`
    report.origin = origin
    const response = await fetch(origin, { signal: AbortSignal.timeout(5_000) })
    assert(response.ok && (await response.text()).includes('id="root"'), 'The run-owned dashboard build is unavailable')
    const browser = await chromium.launch({
      executablePath: process.env.AUTO_BUDGET_CHROMIUM,
      timeout: 15_000,
      env: { PATH: process.env.PATH, TMPDIR: work },
      args: [
        `--proxy-server=${origin}`,
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
        '--disable-background-networking',
        '--disable-component-update',
      ],
    })
    try {
      await drive(browser, origin, evidence)
    } finally {
      await browser.close()
    }
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
  report.status = 'passed'
  console.log('Verified category creation, allowance persistence, and no rollover in the mocked dashboard.')
} catch (error) {
  report.error = error.message
  throw error
} finally {
  await rm(work, { recursive: true, force: true })
  await writeFile(join(evidence, 'result.json'), JSON.stringify(report, null, 2) + '\n')
}
