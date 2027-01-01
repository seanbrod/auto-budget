export const category = { id: '00000000000000000000000000000001', name: 'Verification groceries' }
export const month = '2026-12'
export const nextMonth = '2027-01'
export const allowanceCents = 5005
export const sessionToken = 'synthetic-ui-session'

export function budgetMock() {
  const categories = []
  const budgets = new Map()
  const requests = []
  const emptyReads = {
    '/v1/plaid/items': { items: [] },
    '/v1/accounts': { accounts: [] },
    '/v1/transactions': { transactions: [] },
    '/v1/dashboard': { categories: {}, unclassified_count: 0 },
    '/v1/category-rules': { rules: [] },
    '/v1/expected': { entries: [] },
    '/v1/forecast-matches': { matches: [] },
    '/v1/forecast': { as_of: '2026-12-15', starting_cents: null, oldest_sync_completed_at: null, months: [], warnings: [], estimate: true },
  }

  function respond(method, path, input) {
    if (method === 'GET') {
      if (path === '/api/me') return { json: { household_id: 'synthetic-household' } }
      if (path === '/v1/categories') return { json: { categories } }
      if (path === `/v1/budgets/${month}` || path === `/v1/budgets/${nextMonth}`) {
        return { json: { allowances: budgets.get(path) ?? {} } }
      }
      if (Object.hasOwn(emptyReads, path)) return { json: emptyReads[path] }
    }

    if (method === 'POST' && path === '/v1/categories' && input?.name === category.name && !categories.length) {
      categories.push(category)
      return { status: 201, json: category }
    }

    if (method === 'PUT' && path === `/v1/budgets/${month}` && categories.length &&
        input?.allowances?.[category.id] === allowanceCents && Object.keys(input.allowances).length === 1) {
      budgets.set(path, input.allowances)
      return { json: { allowances: input.allowances } }
    }

    return undefined
  }

  return { budgets, requests, respond }
}
