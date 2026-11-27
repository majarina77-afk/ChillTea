import { useState, useEffect } from 'react'

export function formatRupiah(amount) {
  const numeric = Number(amount) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric)
}

export function formatDateTime(isoString) {
  if (!isoString) return '-'
  try {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch {
    return '-'
  }
}

export function generateReceiptNumber(existingOrders = []) {
  const existingSet = new Set(existingOrders.map((o) => o.receiptNumber?.toUpperCase()))
  for (let attempt = 0; attempt < 100; attempt++) {
    const digits = Math.floor(1000 + Math.random() * 9000)
    const candidate = `#CT-${digits}`
    if (!existingSet.has(candidate)) {
      return candidate
    }
  }
  return `#CT-${Date.now().toString().slice(-4)}`
}

export function normalizePhone(phone = '') {
  return phone.replace(/[^0-9]/g, '')
}

// `migrate` (optional, must be a stable module-level function) upgrades data
// loaded from storage without discarding what the user already has.
export function useLocalStorageData(key, initialValue, migrate) {
  const [state, setState] = useState(() => {
    const apply = (value) => (migrate ? migrate(value) : value)
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) {
        return apply(JSON.parse(raw))
      }
      const seeded = apply(initialValue)
      window.localStorage.setItem(key, JSON.stringify(seeded))
      return seeded
    } catch {
      return initialValue
    }
  })

  // Live sync: changes made in another browser tab (e.g. cashier updating an
  // order) are reflected here without a reload.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.storageArea !== window.localStorage || e.key !== key || e.newValue === null) return
      try {
        const parsed = JSON.parse(e.newValue)
        setState(migrate ? migrate(parsed) : parsed)
      } catch {
        // Ignore malformed external writes
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, migrate])

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors safely
    }
  }, [key, state])

  return [state, setState]
}
