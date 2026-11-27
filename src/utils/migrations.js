import { INITIAL_VOUCHERS } from '../data/seedData'

const PROMO_SEED_MARKER = 'chilltea_promo_seed_v2'

// Adds the Tahap 2 seed vouchers (CHILL10, HEMAT5K) once, keeping every
// voucher the user already has. A marker prevents them from reappearing
// after an admin deletes them.
export function migrateVouchers(list) {
  const current = Array.isArray(list) ? list : []
  try {
    if (window.localStorage.getItem(PROMO_SEED_MARKER) === '1') return current
    window.localStorage.setItem(PROMO_SEED_MARKER, '1')
  } catch {
    return current
  }
  const codes = new Set(current.map((v) => String(v.code).toUpperCase()))
  const missing = INITIAL_VOUCHERS.filter((v) => !codes.has(v.code))
  return [...current, ...missing]
}

// Orders created before Tahap 2 already granted stamps at checkout, so they
// are flagged to avoid double-awarding when completed.
export function migrateOrders(list) {
  if (!Array.isArray(list)) return []
  return list.map((o) => (o.stampsAwarded === undefined ? { ...o, stampsAwarded: true } : o))
}

// Ensures every stamp record has a history array.
export function migrateStamps(map) {
  if (!map || typeof map !== 'object') return {}
  const result = {}
  for (const [phone, rec] of Object.entries(map)) {
    let history = Array.isArray(rec.history) ? rec.history : []
    if (history.length === 0 && (rec.stamps || 0) > 0) {
      history = [
        {
          id: `h-legacy-${phone}`,
          type: 'earn',
          amount: rec.stamps,
          receiptNumber: '',
          note: 'Saldo stempel sebelumnya',
          date: rec.updatedAt || new Date().toISOString(),
        },
      ]
    }
    result[phone] = { ...rec, history }
  }
  return result
}
