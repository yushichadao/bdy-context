// Dependency-boundary shim for dsh-context's cost module.
// Upstream cost.ts stays byte-for-byte unchanged. At build time all relative
// imports of ../cost and ./cost are aliased here, so currency rendering becomes
// WorkBuddy / WorkBuddy Code credits without touching upstream components or CSS.
export * from '../upstream/shared/pricing.ts'

export function toCurrency(amount) {
  return finiteAmount(amount)
}

export function displayCurrencyOf() {
  return 'cny'
}

export function formatCost(amount, _currency) {
  const n = finiteAmount(amount)
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' 积分'
}

export function formatPriceRate(amount, _currency) {
  const n = finiteAmount(amount)
  return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 }) + ' 积分'
}

function finiteAmount(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}
