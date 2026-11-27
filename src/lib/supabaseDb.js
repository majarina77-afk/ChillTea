import { supabase, isSupabaseConfigured } from './supabase'
import {
  INITIAL_MENUS,
  INITIAL_TOPPINGS,
  INITIAL_VOUCHERS,
} from '../data/seedData'

// --- Helpers ---

function isImageUrl(val) {
  return typeof val === 'string' && /^(https?:\/\/|\/|data:)/i.test(val.trim())
}

function buildVoucherDescription(type, value, minOrder) {
  const formattedVal =
    type === 'percent'
      ? `${value}%`
      : `Rp${Number(value || 0).toLocaleString('id-ID')}`
  const base = type === 'percent' ? `Diskon ${formattedVal}` : `Potongan langsung ${formattedVal}`
  return minOrder > 0
    ? `${base} min. belanja Rp${Number(minOrder).toLocaleString('id-ID')}`
    : `${base} tanpa minimal belanja`
}

// --- Row <-> App Model Mappers ---

export function rowToMenu(row) {
  const rawImage = row.image ?? row.image_url ?? ''
  const hasUrl = isImageUrl(rawImage)
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price) || 0,
    description: row.description || '',
    badge: row.badge || '',
    soldOut: row.is_available === false || Boolean(row.sold_out),
    visualTheme: hasUrl ? 'matcha' : (rawImage || 'matcha'),
    imageUrl: hasUrl ? rawImage : '',
  }
}

export function menuToRow(menu) {
  return {
    id: menu.id,
    name: menu.name,
    category: menu.category,
    price: Number(menu.price) || 0,
    description: menu.description || '',
    badge: menu.badge || '',
    image: menu.imageUrl?.trim() ? menu.imageUrl.trim() : (menu.visualTheme || 'matcha'),
    is_available: !menu.soldOut,
  }
}

export function rowToTopping(row) {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price) || 0,
    available: (row.is_available ?? row.available) !== false,
  }
}

export function toppingToRow(topping) {
  return {
    id: topping.id,
    name: topping.name,
    price: Number(topping.price) || 0,
    is_available: topping.available !== false,
  }
}

export function rowToVoucher(row) {
  const code = String(row.code || '').toUpperCase()
  const type = (row.discount_type ?? row.type) === 'fixed' ? 'fixed' : 'percent'
  const value = Number(row.discount_value ?? row.value ?? 0)
  const minOrder = Number(row.min_purchase ?? row.min_order ?? 0)
  return {
    id: row.id || code,
    code,
    type,
    value,
    maxDiscount: Number(row.max_discount ?? 0),
    minOrder,
    description: row.description || buildVoucherDescription(type, value, minOrder),
    active: (row.is_active ?? row.active) !== false,
  }
}

export function voucherToRow(voucher) {
  return {
    code: String(voucher.code || '').toUpperCase(),
    discount_type: voucher.type === 'fixed' ? 'fixed' : 'percent',
    discount_value: Number(voucher.value) || 0,
    min_purchase: Number(voucher.minOrder) || 0,
    is_active: voucher.active !== false,
  }
}

export function rowToOrder(row) {
  let parsedItems = row.items
  if (typeof parsedItems === 'string') {
    try {
      parsedItems = JSON.parse(parsedItems)
    } catch {
      parsedItems = []
    }
  }
  const subtotal = Number(row.subtotal) || 0
  const discount = Number(row.discount) || 0
  const total = Number(row.total) || 0
  const deliveryFee = Math.max(0, total - Math.max(0, subtotal - discount))

  return {
    id: row.id,
    receiptNumber: String(row.id || '').startsWith('#CT-')
      ? row.id
      : (row.receipt_number ?? row.id),
    customerName: row.customer_name ?? '',
    customerPhone: row.customer_phone ?? '',
    orderType: row.order_type ?? 'Pickup',
    deliveryAddress: row.notes ?? row.delivery_address ?? '',
    status: row.status || 'Menunggu Konfirmasi',
    createdAt: row.created_at ?? new Date().toISOString(),
    items: Array.isArray(parsedItems) ? parsedItems : [],
    subtotal,
    discount,
    voucherCode: row.voucher_code ?? '',
    deliveryFee,
    total,
    stampsAwarded: row.status === 'Selesai',
  }
}

export function orderToRow(order) {
  return {
    id: order.receiptNumber || order.id,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    order_type: order.orderType,
    notes: order.deliveryAddress || '',
    status: order.status,
    items: order.items || [],
    subtotal: Number(order.subtotal) || 0,
    discount: Number(order.discount) || 0,
    voucher_code: order.voucherCode || '',
    total: Number(order.total) || 0,
    created_at: order.createdAt,
  }
}

// --- Fetch & Auto-Seed ---

async function fetchOrSeedTable(tableName, seedItems, toRow, fromRow) {
  const { data, error } = await supabase.from(tableName).select('*')
  if (error) {
    return { ok: false, error, data: null }
  }
  if (Array.isArray(data) && data.length === 0 && seedItems.length > 0) {
    const rowsToInsert = seedItems.map(toRow)
    const { data: inserted, error: insertError } = await supabase
      .from(tableName)
      .insert(rowsToInsert)
      .select('*')

    if (!insertError && Array.isArray(inserted)) {
      return { ok: true, seeded: true, data: inserted.map(fromRow) }
    }
    return { ok: false, error: insertError, data: null }
  }
  return { ok: true, seeded: false, data: (data || []).map(fromRow) }
}

export async function fetchAndSeedAll() {
  if (!isSupabaseConfigured || !supabase) {
    return { connected: false, reason: 'not_configured' }
  }

  try {
    const [productsRes, toppingsRes, vouchersRes, ordersRes] = await Promise.all([
      fetchOrSeedTable('products', INITIAL_MENUS, menuToRow, rowToMenu),
      fetchOrSeedTable('toppings', INITIAL_TOPPINGS, toppingToRow, rowToTopping),
      fetchOrSeedTable('vouchers', INITIAL_VOUCHERS, voucherToRow, rowToVoucher),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ])

    const anyError =
      productsRes.error || toppingsRes.error || vouchersRes.error || ordersRes.error

    if (anyError?.code === '42501') {
      return { connected: false, reason: 'permission_denied', error: anyError }
    }

    return {
      connected: true,
      products: productsRes.ok ? productsRes.data : null,
      toppings: toppingsRes.ok ? toppingsRes.data : null,
      vouchers: vouchersRes.ok ? vouchersRes.data : null,
      orders: !ordersRes.error && Array.isArray(ordersRes.data)
        ? ordersRes.data.map(rowToOrder)
        : null,
    }
  } catch (err) {
    return { connected: false, reason: 'network_error', error: err }
  }
}

// --- CRUD Operations ---

export async function upsertProductToSupabase(menu) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('products').upsert(menuToRow(menu), { onConflict: 'id' })
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function deleteProductFromSupabase(menuId) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('products').delete().eq('id', menuId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function updateProductSoldOutInSupabase(menuId, soldOut) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('products')
      .update({ is_available: !soldOut })
      .eq('id', menuId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function upsertToppingToSupabase(topping) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('toppings')
      .upsert(toppingToRow(topping), { onConflict: 'id' })
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function deleteToppingFromSupabase(toppingId) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('toppings').delete().eq('id', toppingId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function updateToppingAvailableInSupabase(toppingId, available) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('toppings')
      .update({ is_available: available })
      .eq('id', toppingId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function upsertVoucherToSupabase(voucher) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('vouchers')
      .upsert(voucherToRow(voucher), { onConflict: 'code' })
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function deleteVoucherFromSupabase(voucherCode) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('vouchers').delete().eq('code', voucherCode)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function updateVoucherActiveInSupabase(voucherCode, active) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('vouchers')
      .update({ is_active: active })
      .eq('code', voucherCode)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function createOrderInSupabase(order) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('orders').insert(orderToRow(order))
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function updateOrderStatusInSupabase(orderId, status) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function deleteOrderFromSupabase(orderId) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('orders').delete().eq('id', orderId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function reseedAllInSupabase() {
  if (!supabase) return { ok: false }
  try {
    await Promise.all([
      supabase.from('products').upsert(INITIAL_MENUS.map(menuToRow), { onConflict: 'id' }),
      supabase.from('toppings').upsert(INITIAL_TOPPINGS.map(toppingToRow), { onConflict: 'id' }),
      supabase.from('vouchers').upsert(INITIAL_VOUCHERS.map(voucherToRow), { onConflict: 'code' }),
    ])
    return { ok: true }
  } catch (error) {
    return { ok: false, error }
  }
}

// --- Realtime Subscriptions ---

export function subscribeToChillTeaTables({ onProducts, onToppings, onVouchers, onOrders }) {
  if (!isSupabaseConfigured || !supabase) return () => {}

  const refreshTable = async (tableName) => {
    try {
      if (tableName === 'products' && onProducts) {
        const { data, error } = await supabase.from('products').select('*')
        if (!error && Array.isArray(data)) onProducts(data.map(rowToMenu))
      } else if (tableName === 'toppings' && onToppings) {
        const { data, error } = await supabase.from('toppings').select('*')
        if (!error && Array.isArray(data)) onToppings(data.map(rowToTopping))
      } else if (tableName === 'vouchers' && onVouchers) {
        const { data, error } = await supabase.from('vouchers').select('*')
        if (!error && Array.isArray(data)) onVouchers(data.map(rowToVoucher))
      } else if (tableName === 'orders' && onOrders) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
        if (!error && Array.isArray(data)) onOrders(data.map(rowToOrder))
      }
    } catch {
      // Ignore transient realtime refresh errors
    }
  }

  const channel = supabase
    .channel('chilltea-realtime-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () =>
      refreshTable('products'),
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'toppings' }, () =>
      refreshTable('toppings'),
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'vouchers' }, () =>
      refreshTable('vouchers'),
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () =>
      refreshTable('orders'),
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}
