import { supabase, isSupabaseConfigured } from './supabase'
import {
  INITIAL_MENUS,
  INITIAL_TOPPINGS,
  INITIAL_VOUCHERS,
} from '../data/seedData'

// --- Row <-> App Model Mappers ---

export function rowToMenu(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price) || 0,
    description: row.description || '',
    badge: row.badge || '',
    soldOut: Boolean(row.sold_out ?? row.soldOut ?? false),
    visualTheme: row.visual_theme ?? row.visualTheme ?? 'matcha',
    imageUrl: row.image_url ?? row.imageUrl ?? '',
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
    sold_out: Boolean(menu.soldOut),
    visual_theme: menu.visualTheme || 'matcha',
    image_url: menu.imageUrl || '',
  }
}

export function rowToTopping(row) {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price) || 0,
    available: row.available !== false,
  }
}

export function toppingToRow(topping) {
  return {
    id: topping.id,
    name: topping.name,
    price: Number(topping.price) || 0,
    available: topping.available !== false,
  }
}

export function rowToVoucher(row) {
  return {
    id: row.id,
    code: String(row.code || '').toUpperCase(),
    type: row.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(row.value) || 0,
    maxDiscount: Number(row.max_discount ?? row.maxDiscount ?? 0),
    minOrder: Number(row.min_order ?? row.minOrder ?? 0),
    description: row.description || '',
    active: row.active !== false,
  }
}

export function voucherToRow(voucher) {
  return {
    id: voucher.id,
    code: String(voucher.code || '').toUpperCase(),
    type: voucher.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(voucher.value) || 0,
    max_discount: Number(voucher.maxDiscount) || 0,
    min_order: Number(voucher.minOrder) || 0,
    description: voucher.description || '',
    active: voucher.active !== false,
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
  return {
    id: row.id,
    receiptNumber: row.receipt_number ?? row.receiptNumber ?? '',
    customerName: row.customer_name ?? row.customerName ?? '',
    customerPhone: row.customer_phone ?? row.customerPhone ?? '',
    orderType: row.order_type ?? row.orderType ?? 'Pickup',
    deliveryAddress: row.delivery_address ?? row.deliveryAddress ?? '',
    status: row.status || 'Menunggu Konfirmasi',
    createdAt: row.created_at ?? row.createdAt ?? new Date().toISOString(),
    items: Array.isArray(parsedItems) ? parsedItems : [],
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    voucherCode: row.voucher_code ?? row.voucherCode ?? '',
    deliveryFee: Number(row.delivery_fee ?? row.deliveryFee ?? 0),
    total: Number(row.total) || 0,
    stampsAwarded: Boolean(row.stamps_awarded ?? row.stampsAwarded ?? false),
  }
}

export function orderToRow(order) {
  return {
    id: order.id,
    receipt_number: order.receiptNumber,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    order_type: order.orderType,
    delivery_address: order.deliveryAddress || '',
    status: order.status,
    created_at: order.createdAt,
    items: order.items || [],
    subtotal: Number(order.subtotal) || 0,
    discount: Number(order.discount) || 0,
    voucher_code: order.voucherCode || '',
    delivery_fee: Number(order.deliveryFee) || 0,
    total: Number(order.total) || 0,
    stamps_awarded: Boolean(order.stampsAwarded),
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
    return { ok: true, seeded: false, data: seedItems }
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
    const { error } = await supabase.from('products').update({ sold_out: soldOut }).eq('id', menuId)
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
    const { error } = await supabase.from('toppings').update({ available }).eq('id', toppingId)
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
      .upsert(voucherToRow(voucher), { onConflict: 'id' })
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function deleteVoucherFromSupabase(voucherId) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('vouchers').delete().eq('id', voucherId)
    return { ok: !error, error }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function updateVoucherActiveInSupabase(voucherId, active) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase.from('vouchers').update({ active }).eq('id', voucherId)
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

export async function updateOrderStatusInSupabase(orderId, status, stampsAwarded) {
  if (!supabase) return { ok: false }
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status, stamps_awarded: stampsAwarded })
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
      supabase.from('vouchers').upsert(INITIAL_VOUCHERS.map(voucherToRow), { onConflict: 'id' }),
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
