import { useState, useMemo } from 'react'
import {
  ClipboardList,
  UtensilsCrossed,
  Plus,
  Pencil,
  Trash2,
  ArrowRight,
  Search,
  Store,
  Bike,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
  Sparkles,
  Ticket,
  Webhook,
  Send,
  TrendingUp,
  CupSoda,
  Trophy,
} from 'lucide-react'
import { DEFAULT_CATEGORIES, ORDER_STATUSES, VISUAL_THEME_OPTIONS } from '../data/seedData'
import { formatRupiah, formatDateTime } from '../utils/format'
import { sendTestWebhook } from '../utils/webhook'
import DrinkIllustration from './DrinkIllustration'

const STATUS_BADGE_STYLES = {
  'Menunggu Konfirmasi': 'bg-[#FAF0DB] text-[#8A5A14] border-[#EBD5A7]',
  'Sedang Diracik': 'bg-[#E6EFF7] text-[#28597A] border-[#C2D9EC]',
  'Siap Diambil': 'bg-[#E6F2EA] text-[#356346] border-[#BED9C7]',
  Selesai: 'bg-[#ECEAE4] text-[#575E59] border-[#DAD5C9]',
}

const NEXT_ACTION_LABEL = {
  'Menunggu Konfirmasi': 'Konfirmasi & Racik',
  'Sedang Diracik': 'Tandai Siap Diambil',
  'Siap Diambil': 'Selesaikan Pesanan',
}

const EMPTY_MENU_FORM = {
  name: '',
  category: DEFAULT_CATEGORIES[0],
  price: '',
  description: '',
  badge: '',
  visualTheme: 'matcha',
  imageUrl: '',
  soldOut: false,
}

const EMPTY_TOPPING_FORM = {
  name: '',
  price: '',
  available: true,
}

const EMPTY_VOUCHER_FORM = {
  code: '',
  type: 'percent',
  value: '',
  minOrder: '',
  maxDiscount: '',
}

export default function AdminDashboard({
  orders,
  menus,
  toppings,
  vouchers,
  webhookConfig,
  onSaveWebhookConfig,
  onSaveVoucher,
  onDeleteVoucher,
  onToggleVoucher,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveMenu,
  onDeleteMenu,
  onToggleMenuSoldOut,
  onSaveTopping,
  onDeleteTopping,
  onToggleToppingAvailable,
  onResetSeedData,
}) {
  const [adminTab, setAdminTab] = useState('orders') // 'orders' | 'catalog'

  // Order Queue Filters & Delete Confirmation
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [orderSearch, setOrderSearch] = useState('')
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState(null)

  // Menu CRUD Modal State
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false)
  const [editingMenuId, setEditingMenuId] = useState(null)
  const [menuForm, setMenuForm] = useState(EMPTY_MENU_FORM)
  const [confirmDeleteMenuId, setConfirmDeleteMenuId] = useState(null)

  // Topping CRUD State
  const [editingToppingId, setEditingToppingId] = useState(null)
  const [toppingForm, setToppingForm] = useState(EMPTY_TOPPING_FORM)
  const [confirmDeleteToppingId, setConfirmDeleteToppingId] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  // Voucher CRUD State
  const [editingVoucherId, setEditingVoucherId] = useState(null)
  const [voucherForm, setVoucherForm] = useState(EMPTY_VOUCHER_FORM)
  const [voucherError, setVoucherError] = useState('')
  const [confirmDeleteVoucherId, setConfirmDeleteVoucherId] = useState(null)

  // Webhook State
  const [webhookUrl, setWebhookUrl] = useState(webhookConfig?.url || '')
  const [webhookEnabled, setWebhookEnabled] = useState(Boolean(webhookConfig?.enabled))
  const [isTestingWebhook, setIsTestingWebhook] = useState(false)
  const [webhookTestResult, setWebhookTestResult] = useState(null)

  const handleSaveWebhookSubmit = (e) => {
    e.preventDefault()
    onSaveWebhookConfig({
      ...webhookConfig,
      url: webhookUrl.trim(),
      enabled: webhookEnabled,
    })
  }

  const handleTestWebhook = async () => {
    setIsTestingWebhook(true)
    setWebhookTestResult(null)
    const result = await sendTestWebhook(webhookUrl)
    setIsTestingWebhook(false)
    setWebhookTestResult({
      ...result,
      testedAt: new Date().toISOString(),
    })
  }

  const resetVoucherForm = () => {
    setEditingVoucherId(null)
    setVoucherForm(EMPTY_VOUCHER_FORM)
    setVoucherError('')
  }

  const startEditVoucher = (voucher) => {
    setEditingVoucherId(voucher.id)
    setVoucherError('')
    setVoucherForm({
      code: voucher.code,
      type: voucher.type,
      value: String(voucher.value),
      minOrder: voucher.minOrder ? String(voucher.minOrder) : '',
      maxDiscount: voucher.maxDiscount ? String(voucher.maxDiscount) : '',
    })
  }

  const handleVoucherSubmit = (e) => {
    e.preventDefault()
    const code = voucherForm.code.trim().toUpperCase().replace(/\s+/g, '')
    const value = Number(voucherForm.value) || 0
    const minOrder = Math.max(0, Number(voucherForm.minOrder) || 0)
    const maxDiscount =
      voucherForm.type === 'percent' ? Math.max(0, Number(voucherForm.maxDiscount) || 0) : 0

    if (!code) return setVoucherError('Kode promo wajib diisi.')
    if (value <= 0) return setVoucherError('Nilai diskon harus lebih dari 0.')
    if (voucherForm.type === 'percent' && value > 100)
      return setVoucherError('Persentase diskon maksimal 100%.')
    if (vouchers.some((v) => v.code.toUpperCase() === code && v.id !== editingVoucherId))
      return setVoucherError(`Kode ${code} sudah digunakan.`)

    const existing = vouchers.find((v) => v.id === editingVoucherId)
    const benefit =
      voucherForm.type === 'percent'
        ? `Diskon ${value}%${maxDiscount ? ` (maks. ${formatRupiah(maxDiscount)})` : ''}`
        : `Potongan langsung ${formatRupiah(value)}`

    onSaveVoucher({
      id: editingVoucherId || `vch-${Date.now()}`,
      code,
      type: voucherForm.type,
      value,
      minOrder,
      maxDiscount,
      description: `${benefit}${minOrder ? ` min. belanja ${formatRupiah(minOrder)}` : ''}`,
      active: existing ? existing.active !== false : true,
    })
    resetVoucherForm()
  }

  // Metrics (Laporan Penjualan Real-Time)
  const stats = useMemo(() => {
    const completedOrders = orders.filter((o) => o.status === 'Selesai')
    const activeOrders = orders.length - completedOrders.length
    const completedRevenue = completedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    let totalCupsSold = 0
    let completedCupsSold = 0
    const menuCounts = {}

    for (const order of orders) {
      const isCompleted = order.status === 'Selesai'
      for (const item of order.items || []) {
        const qty = Number(item.quantity) || 0
        totalCupsSold += qty
        if (isCompleted) completedCupsSold += qty
        if (item.name) {
          menuCounts[item.name] = (menuCounts[item.name] || 0) + qty
        }
      }
    }

    let topMenu = { name: 'Belum ada data', qty: 0 }
    for (const [name, qty] of Object.entries(menuCounts)) {
      if (qty > topMenu.qty) {
        topMenu = { name, qty }
      }
    }

    return {
      completedOrdersCount: completedOrders.length,
      completedRevenue,
      totalOrdersCount: orders.length,
      activeOrders,
      totalCupsSold,
      completedCupsSold,
      topMenu,
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    return orders.filter((order) => {
      const matchStatus = statusFilter === 'Semua' || order.status === statusFilter
      const matchSearch =
        !q ||
        order.receiptNumber?.toLowerCase().includes(q) ||
        order.customerName?.toLowerCase().includes(q) ||
        order.customerPhone?.toLowerCase().includes(q)
      return matchStatus && matchSearch
    })
  }, [orders, statusFilter, orderSearch])

  const availableCategories = useMemo(() => {
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...menus.map((m) => m.category)])).filter(
      Boolean,
    )
  }, [menus])

  // Menu Handlers
  const openAddMenu = () => {
    setEditingMenuId(null)
    setMenuForm(EMPTY_MENU_FORM)
    setIsMenuModalOpen(true)
  }

  const openEditMenu = (menu) => {
    setEditingMenuId(menu.id)
    setMenuForm({
      name: menu.name || '',
      category: menu.category || DEFAULT_CATEGORIES[0],
      price: String(menu.price ?? ''),
      description: menu.description || '',
      badge: menu.badge || '',
      visualTheme: menu.visualTheme || 'matcha',
      imageUrl: menu.imageUrl || '',
      soldOut: Boolean(menu.soldOut),
    })
    setIsMenuModalOpen(true)
  }

  const handleMenuSubmit = (e) => {
    e.preventDefault()
    if (!menuForm.name.trim() || !menuForm.category.trim()) return
    const parsedPrice = Math.max(0, Number(menuForm.price) || 0)

    onSaveMenu({
      id: editingMenuId || `menu-${Date.now()}`,
      name: menuForm.name.trim(),
      category: menuForm.category.trim(),
      price: parsedPrice,
      description: menuForm.description.trim(),
      badge: menuForm.badge.trim(),
      visualTheme: menuForm.visualTheme,
      imageUrl: menuForm.imageUrl.trim(),
      soldOut: Boolean(menuForm.soldOut),
    })

    setIsMenuModalOpen(false)
    setEditingMenuId(null)
    setMenuForm(EMPTY_MENU_FORM)
  }

  // Topping Handlers
  const startEditTopping = (topping) => {
    setEditingToppingId(topping.id)
    setToppingForm({
      name: topping.name,
      price: String(topping.price),
      available: topping.available !== false,
    })
  }

  const cancelEditTopping = () => {
    setEditingToppingId(null)
    setToppingForm(EMPTY_TOPPING_FORM)
  }

  const handleToppingSubmit = (e) => {
    e.preventDefault()
    if (!toppingForm.name.trim()) return
    const parsedPrice = Math.max(0, Number(toppingForm.price) || 0)

    onSaveTopping({
      id: editingToppingId || `top-${Date.now()}`,
      name: toppingForm.name.trim(),
      price: parsedPrice,
      available: Boolean(toppingForm.available),
    })

    setEditingToppingId(null)
    setToppingForm(EMPTY_TOPPING_FORM)
  }

  const advanceStatus = (order) => {
    const idx = ORDER_STATUSES.indexOf(order.status)
    if (idx >= 0 && idx < ORDER_STATUSES.length - 1) {
      onUpdateOrderStatus(order.id, ORDER_STATUSES[idx + 1])
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Banner & Metrics */}
      <section className="rounded-3xl bg-[#242926] text-[#FAF7F2] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A8C9B3]">
              Panel Operasional Outlet
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              Dashboard Admin Kasir
            </h1>
          </div>

          {/* Sub-Tab Switcher */}
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <div className="inline-flex max-w-full overflow-x-auto bg-white/10 p-1 rounded-2xl border border-white/10">
              <button
                type="button"
                onClick={() => setAdminTab('orders')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  adminTab === 'orders'
                    ? 'bg-[#FAF7F2] text-[#242926] shadow-xs'
                    : 'text-[#D6DDD8] hover:text-white'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>Pesanan ({orders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('catalog')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  adminTab === 'catalog'
                    ? 'bg-[#FAF7F2] text-[#242926] shadow-xs'
                    : 'text-[#D6DDD8] hover:text-white'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>Kelola Menu & Topping</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('promo')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  adminTab === 'promo'
                    ? 'bg-[#FAF7F2] text-[#242926] shadow-xs'
                    : 'text-[#D6DDD8] hover:text-white'
                }`}
              >
                <Ticket className="w-4 h-4 shrink-0" />
                <span>Promo & Voucher ({vouchers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('webhook')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  adminTab === 'webhook'
                    ? 'bg-[#FAF7F2] text-[#242926] shadow-xs'
                    : 'text-[#D6DDD8] hover:text-white'
                }`}
              >
                <Webhook className="w-4 h-4 shrink-0" />
                <span>Webhook & Notifikasi</span>
                {webhookConfig?.enabled && webhookConfig?.url && (
                  <span className="w-2 h-2 rounded-full bg-[#88B899]" title="Webhook Aktif" />
                )}
              </button>
            </div>

            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5 bg-[#B4433A] px-3 py-2 rounded-xl text-xs font-semibold">
                <span>Reset data?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSeedData()
                    setConfirmReset(false)
                  }}
                  className="underline font-bold cursor-pointer"
                >
                  Ya
                </button>
                <span>/</span>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="opacity-80 hover:opacity-100 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                title="Kembalikan ke data awal (seed)"
                className="p-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-[#D6DDD8] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Ringkasan Laporan Penjualan Real-Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-5">
          <div className="p-4 rounded-2xl bg-white/7 border border-white/10">
            <div className="flex items-center justify-between text-xs text-[#C2CCC5]">
              <span>Total Pendapatan (Selesai)</span>
              <TrendingUp className="w-4 h-4 text-[#A8C9B3]" />
            </div>
            <div className="font-display text-2xl font-bold mt-1.5 text-[#B8DAC3]">
              {formatRupiah(stats.completedRevenue)}
            </div>
            <p className="text-[11px] text-[#9AA69E] mt-1">
              Dari {stats.completedOrdersCount} pesanan selesai
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/7 border border-white/10">
            <div className="flex items-center justify-between text-xs text-[#C2CCC5]">
              <span>Total Pesanan Masuk</span>
              <ClipboardList className="w-4 h-4 text-[#A8C9B3]" />
            </div>
            <div className="font-display text-2xl font-bold mt-1.5">
              {stats.totalOrdersCount} Pesanan
            </div>
            <p className="text-[11px] text-[#9AA69E] mt-1">
              {stats.activeOrders} dalam proses / antrean
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/7 border border-white/10">
            <div className="flex items-center justify-between text-xs text-[#C2CCC5]">
              <span>Total Cup Terjual</span>
              <CupSoda className="w-4 h-4 text-[#A8C9B3]" />
            </div>
            <div className="font-display text-2xl font-bold mt-1.5">
              {stats.totalCupsSold} Cup
            </div>
            <p className="text-[11px] text-[#9AA69E] mt-1">
              {stats.completedCupsSold} cup sudah selesai diracik
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/7 border border-white/10">
            <div className="flex items-center justify-between text-xs text-[#C2CCC5]">
              <span>Menu Terlaris</span>
              <Trophy className="w-4 h-4 text-[#DFC59B]" />
            </div>
            <div
              className="font-display text-lg sm:text-xl font-bold mt-1.5 truncate"
              title={stats.topMenu.name}
            >
              {stats.topMenu.name}
            </div>
            <p className="text-[11px] text-[#9AA69E] mt-1">
              {stats.topMenu.qty > 0
                ? `${stats.topMenu.qty} cup telah dipesan`
                : 'Belum ada transaksi'}
            </p>
          </div>
        </div>
      </section>

      {/* TAB 1: ANTREAN PESANAN */}
      {adminTab === 'orders' && (
        <section className="space-y-5">
          {/* Filter & Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['Semua', ...ORDER_STATUSES].map((st) => {
                const active = statusFilter === st
                const count =
                  st === 'Semua' ? orders.length : orders.filter((o) => o.status === st).length
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#5A7D68] text-white border-[#5A7D68]'
                        : 'bg-[#FFFDF9] text-[#49524C] border-[#E3DBC9] hover:border-[#6B8E78]'
                    }`}
                  >
                    <span>{st}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-[#F2ECE1] text-[#6B746E]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#737C76] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Cari #CT-XXXX atau nama..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] text-xs font-medium focus:outline-none focus:border-[#5A7D68]"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#242926]">
                Tidak ada pesanan pada filter ini
              </p>
              <p className="text-xs text-[#6E7771] mt-1">
                Pesanan baru dari pelanggan akan langsung muncul di antrean ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredOrders.map((order) => {
                const nextActionText = NEXT_ACTION_LABEL[order.status]
                const statusStyle =
                  STATUS_BADGE_STYLES[order.status] || STATUS_BADGE_STYLES['Menunggu Konfirmasi']

                return (
                  <article
                    key={order.id}
                    className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs"
                  >
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-xl font-bold text-[#242926]">
                              {order.receiptNumber}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusStyle}`}
                            >
                              {order.status}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[#3F4842] text-[11px] font-semibold">
                              {order.orderType === 'Delivery' ? (
                                <Bike className="w-3 h-3" />
                              ) : (
                                <Store className="w-3 h-3" />
                              )}
                              {order.orderType}
                            </span>
                          </div>
                          <p className="text-xs text-[#59625C] mt-1">
                            <strong>{order.customerName}</strong> • {order.customerPhone} •{' '}
                            {formatDateTime(order.createdAt)}
                          </p>
                          {order.orderType === 'Delivery' && order.deliveryAddress && (
                            <p className="text-xs text-[#4A6B57] bg-[#EDF3EF] px-2.5 py-1.5 rounded-lg mt-2">
                              Antar ke: {order.deliveryAddress}
                            </p>
                          )}
                        </div>

                        {/* Delete Order Button */}
                        {confirmDeleteOrderId === order.id ? (
                          <div className="flex items-center gap-1 bg-[#FDF2F1] border border-[#EBC5C1] px-2.5 py-1 rounded-xl text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteOrder(order.id)
                                setConfirmDeleteOrderId(null)
                              }}
                              className="font-bold text-[#B4433A] cursor-pointer"
                            >
                              Hapus
                            </button>
                            <span className="text-[#C7B2B0]">|</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOrderId(null)}
                              className="text-[#6E7771] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteOrderId(order.id)}
                            title="Hapus pesanan"
                            className="p-2 rounded-xl text-[#8A928D] hover:text-[#B4433A] hover:bg-[#FDF2F1] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Order Items */}
                      <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE2D3] p-3.5 space-y-2">
                        {order.items.map((item, i) => (
                          <div
                            key={`${order.id}-${i}`}
                            className="flex items-start justify-between gap-2 text-xs pb-2 last:pb-0 border-b last:border-b-0 border-[#EAE2D3]"
                          >
                            <div>
                              <span className="font-bold text-[#242926]">
                                {item.quantity}x {item.name}
                              </span>
                              <p className="text-[11px] text-[#66706A]">
                                {item.sugarLevel} • {item.iceLevel}
                                {item.toppings?.length > 0 &&
                                  ` • +${item.toppings.map((t) => t.name).join(', ')}`}
                              </p>
                              {item.note && (
                                <p className="text-[11px] italic text-[#7A837D]">
                                  &ldquo;{item.note}&rdquo;
                                </p>
                              )}
                            </div>
                            <span className="font-semibold text-[#242926] shrink-0">
                              {formatRupiah(item.unitTotal * item.quantity)}
                            </span>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-[#DFD7C7] flex items-center justify-between text-xs font-bold text-[#242926]">
                          <span>
                            Total Bayar
                            {order.voucherCode ? ` (Voucher ${order.voucherCode})` : ''}
                          </span>
                          <span className="text-sm">{formatRupiah(order.total)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Progression Controls */}
                    <div className="pt-2 border-t border-[#EFE9DD] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                      <select
                        aria-label={`Ubah status pesanan ${order.receiptNumber}`}
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] text-xs font-semibold text-[#242926] focus:outline-none focus:border-[#5A7D68] cursor-pointer"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            Status: {st}
                          </option>
                        ))}
                      </select>

                      {nextActionText ? (
                        <button
                          type="button"
                          onClick={() => advanceStatus(order)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span>{nextActionText}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EDF3EF] text-[#4A6B57] text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Pesanan Selesai</span>
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: KELOLA MENU & TOPPING */}
      {adminTab === 'catalog' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLS: CRUD MENU MINUMAN */}
          <section className="xl:col-span-8 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECE5D8]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#242926]">
                  Daftar Menu Minuman ({menus.length})
                </h2>
                <p className="text-xs text-[#6B746E]">
                  Tambah, ubah harga/detail, hapus, atau atur status stok Sold Out secara instan.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddMenu}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Menu</span>
              </button>
            </div>

            <div className="space-y-3">
              {menus.map((menu) => (
                <div
                  key={menu.id}
                  className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E6DFD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-[#E3DBC9]">
                      <DrinkIllustration
                        theme={menu.visualTheme}
                        imageUrl={menu.imageUrl}
                        name={menu.name}
                        className="h-16"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A7D68]">
                          {menu.category}
                        </span>
                        {menu.badge && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8F0EB] text-[#3F614C] font-semibold">
                            {menu.badge}
                          </span>
                        )}
                        {menu.soldOut && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F8E7E5] text-[#A63A32] font-bold uppercase">
                            Sold Out
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#242926] truncate mt-0.5">
                        {menu.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#4A524D]">
                        {formatRupiah(menu.price)}
                      </p>
                    </div>
                  </div>

                  {/* Row Actions: Toggle Sold Out, Edit, Delete */}
                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleMenuSoldOut(menu.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        menu.soldOut
                          ? 'bg-[#F8E7E5] text-[#A63A32] border-[#E8C5C1] hover:bg-[#F3D8D5]'
                          : 'bg-[#EDF3EF] text-[#3F614C] border-[#C6DBD0] hover:bg-[#DCE8E0]'
                      }`}
                    >
                      {menu.soldOut ? 'Sold Out (Aktifkan)' : 'Tersedia'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditMenu(menu)}
                      title="Edit menu"
                      className="p-2 rounded-xl bg-white border border-[#E2DACB] text-[#242926] hover:border-[#5A7D68] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {confirmDeleteMenuId === menu.id ? (
                      <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FDF2F1] border border-[#EBC5C1] text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMenu(menu.id)
                            setConfirmDeleteMenuId(null)
                          }}
                          className="font-bold text-[#B4433A] cursor-pointer"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMenuId(null)}
                          className="text-[#6E7771] ml-1 cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMenuId(menu.id)}
                        title="Hapus menu"
                        className="p-2 rounded-xl bg-white border border-[#E2DACB] text-[#8A928D] hover:text-[#B4433A] hover:border-[#EBC5C1] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* RIGHT 4 COLS: CRUD OPSI TOPPING */}
          <section className="xl:col-span-4 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="pb-4 border-b border-[#ECE5D8]">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#5A7D68]" />
                <h2 className="font-display text-xl font-semibold text-[#242926]">
                  Kelola Topping ({toppings.length})
                </h2>
              </div>
              <p className="text-xs text-[#6B746E] mt-0.5">
                Atur daftar topping berbayar untuk modal kustomisasi minuman.
              </p>
            </div>

            {/* Add / Edit Topping Form */}
            <form
              onSubmit={handleToppingSubmit}
              className="p-4 rounded-2xl bg-[#F3EDE2] border border-[#E3DBC9] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#242926]">
                  {editingToppingId ? 'Edit Topping' : 'Tambah Topping Baru'}
                </span>
                {editingToppingId && (
                  <button
                    type="button"
                    onClick={cancelEditTopping}
                    className="text-[11px] font-semibold text-[#6E7771] hover:text-[#242926] cursor-pointer"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <input
                  type="text"
                  required
                  value={toppingForm.name}
                  onChange={(e) => setToppingForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nama topping (misal: Oat Milk)"
                  className="w-full px-3 py-2 text-xs font-medium rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  step="500"
                  required
                  value={toppingForm.price}
                  onChange={(e) => setToppingForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="Harga (Rp)"
                  className="flex-1 px-3 py-2 text-xs font-medium rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {editingToppingId ? 'Simpan' : '+ Tambah'}
                </button>
              </div>
            </form>

            {/* Topping List */}
            <div className="space-y-2.5">
              {toppings.map((topping) => {
                const isAvailable = topping.available !== false
                return (
                  <div
                    key={topping.id}
                    className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E6DFD1] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#242926] truncate">
                          {topping.name}
                        </span>
                        {!isAvailable && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#F8E7E5] text-[#A63A32] font-bold">
                            Habis
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#4A6B57] font-semibold">
                        +{formatRupiah(topping.price)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleToppingAvailable(topping.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          isAvailable
                            ? 'bg-[#EDF3EF] text-[#3F614C] border-[#C6DBD0]'
                            : 'bg-[#F8E7E5] text-[#A63A32] border-[#E8C5C1]'
                        }`}
                      >
                        {isAvailable ? 'Ready' : 'Habis'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditTopping(topping)}
                        title="Edit topping"
                        className="p-1.5 rounded-lg bg-white border border-[#E2DACB] text-[#242926] hover:border-[#5A7D68] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteToppingId === topping.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTopping(topping.id)
                            setConfirmDeleteToppingId(null)
                          }}
                          className="px-2 py-1 rounded-lg bg-[#B4433A] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Yakin?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteToppingId(topping.id)}
                          title="Hapus topping"
                          className="p-1.5 rounded-lg bg-white border border-[#E2DACB] text-[#8A928D] hover:text-[#B4433A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PROMO & VOUCHER */}
      {adminTab === 'promo' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-5 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 shadow-2xs">
            <div className="pb-4 border-b border-[#ECE5D8]">
              <div className="flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-[#5A7D68]" />
                <h2 className="font-display text-xl font-semibold text-[#242926]">
                  {editingVoucherId ? 'Edit Kode Promo' : 'Tambah Kode Promo'}
                </h2>
              </div>
              <p className="text-xs text-[#6B746E] mt-0.5">
                Kode akan divalidasi otomatis di keranjang pelanggan.
              </p>
            </div>

            <form onSubmit={handleVoucherSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  Kode Promo <span className="text-[#B4433A]">*</span>
                </label>
                <input
                  type="text"
                  value={voucherForm.code}
                  onChange={(e) =>
                    setVoucherForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="Contoh: CHILL10"
                  className="w-full px-3.5 py-2.5 text-sm font-semibold uppercase rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1.5">Tipe Diskon</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'percent', label: 'Persentase (%)' },
                    { id: 'fixed', label: 'Nominal (Rp)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVoucherForm((f) => ({ ...f, type: opt.id }))}
                      className={`py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        voucherForm.type === opt.id
                          ? 'bg-[#242926] text-[#FAF7F2] border-[#242926]'
                          : 'bg-[#FAF7F2] text-[#242926] border-[#DDD4C3] hover:border-[#6B8E78]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    {voucherForm.type === 'percent' ? 'Besar Diskon (%)' : 'Potongan (Rp)'}{' '}
                    <span className="text-[#B4433A]">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={voucherForm.value}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, value: e.target.value }))}
                    placeholder={voucherForm.type === 'percent' ? '10' : '5000'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Minimal Belanja (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={voucherForm.minOrder}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, minOrder: e.target.value }))}
                    placeholder="0 = tanpa minimal"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
              </div>

              {voucherForm.type === 'percent' && (
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Maksimal Potongan (Rp, opsional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={voucherForm.maxDiscount}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, maxDiscount: e.target.value }))}
                    placeholder="0 = tanpa batas"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
              )}

              {voucherError && (
                <div className="p-3 rounded-xl bg-[#FDF2F1] border border-[#EBC5C1] text-xs font-medium text-[#B4433A]">
                  {voucherError}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                {editingVoucherId && (
                  <button
                    type="button"
                    onClick={resetVoucherForm}
                    className="px-4 py-2.5 rounded-xl bg-[#F2ECE1] text-[#242926] text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {editingVoucherId ? 'Simpan Perubahan' : '+ Tambah Promo'}
                </button>
              </div>
            </form>
          </section>

          <section className="xl:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="pb-4 border-b border-[#ECE5D8]">
              <h2 className="font-display text-xl font-semibold text-[#242926]">
                Daftar Voucher ({vouchers.length})
              </h2>
              <p className="text-xs text-[#6B746E]">
                Aktifkan atau nonaktifkan kode kapan saja. Voucher nonaktif tidak dapat dipakai pelanggan.
              </p>
            </div>

            {vouchers.length === 0 ? (
              <p className="text-sm text-[#6E7771] py-6 text-center">Belum ada voucher. Tambahkan kode promo pertama Anda.</p>
            ) : (
              <div className="space-y-3">
                {vouchers.map((v) => {
                  const isActive = v.active !== false
                  return (
                    <div
                      key={v.id}
                      className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isActive ? 'bg-[#FAF7F2] border-[#E6DFD1]' : 'bg-[#F4F1EA] border-[#E6DFD1] opacity-70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-lg font-bold text-[#242926] tracking-wide">
                            {v.code}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8F0EB] text-[#3F614C] font-bold">
                            {v.type === 'percent' ? `${v.value}%` : formatRupiah(v.value)}
                          </span>
                          {!isActive && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ECEAE4] text-[#575E59] font-bold uppercase">
                              Nonaktif
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5F6862] mt-0.5">
                          {v.description ||
                            (v.minOrder ? `Min. belanja ${formatRupiah(v.minOrder)}` : 'Tanpa minimal belanja')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleVoucher(v.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                            isActive
                              ? 'bg-[#EDF3EF] text-[#3F614C] border-[#C6DBD0]'
                              : 'bg-[#F8E7E5] text-[#A63A32] border-[#E8C5C1]'
                          }`}
                        >
                          {isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditVoucher(v)}
                          title="Edit voucher"
                          className="p-2 rounded-xl bg-white border border-[#E2DACB] text-[#242926] hover:border-[#5A7D68] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteVoucherId === v.id ? (
                          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FDF2F1] border border-[#EBC5C1] text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteVoucher(v.id)
                                setConfirmDeleteVoucherId(null)
                                if (editingVoucherId === v.id) resetVoucherForm()
                              }}
                              className="font-bold text-[#B4433A] cursor-pointer"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteVoucherId(null)}
                              className="text-[#6E7771] ml-1 cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteVoucherId(v.id)}
                            title="Hapus voucher"
                            className="p-2 rounded-xl bg-white border border-[#E2DACB] text-[#8A928D] hover:text-[#B4433A] hover:border-[#EBC5C1] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: WEBHOOK & NOTIFIKASI */}
      {adminTab === 'webhook' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="pb-4 border-b border-[#ECE5D8]">
              <div className="flex items-center gap-2">
                <Webhook className="w-4 h-4 text-[#5A7D68]" />
                <h2 className="font-display text-xl font-semibold text-[#242926]">
                  Integrasi Webhook Notifikasi
                </h2>
              </div>
              <p className="text-xs text-[#6B746E] mt-1">
                Kirim notifikasi HTTP POST (JSON) otomatis ke server eksternal (n8n, Zapier, Make, atau backend outlet) setiap ada pesanan baru maupun perubahan status pesanan.
              </p>
            </div>

            <form onSubmit={handleSaveWebhookSubmit} className="space-y-4">
              {/* Toggle Aktif / Nonaktif */}
              <div className="p-4 rounded-2xl bg-[#F3EDE2] border border-[#E3DBC9] flex items-center justify-between gap-4">
                <div>
                  <span className="text-sm font-bold text-[#242926] block">
                    Status Pengiriman Webhook
                  </span>
                  <span className="text-xs text-[#5F6862]">
                    {webhookEnabled
                      ? 'Aktif — notifikasi dikirim otomatis saat checkout & update status.'
                      : 'Nonaktif — tidak ada request eksternal yang dikirim.'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={webhookEnabled}
                  onClick={() => setWebhookEnabled((v) => !v)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    webhookEnabled ? 'bg-[#5A7D68]' : 'bg-[#CFC8B9]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                      webhookEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Input URL */}
              <div>
                <label
                  htmlFor="webhook-url-input"
                  className="block text-xs font-semibold text-[#242926] mb-1.5"
                >
                  URL Endpoint Webhook (Opsional)
                </label>
                <input
                  id="webhook-url-input"
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://webhook.site/..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF7F2] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
                <p className="text-[11px] text-[#7A837D] mt-1">
                  Pengiriman webhook berjalan di latar belakang dengan proteksi error sehingga tidak akan mengganggu kasir maupun pelanggan jika URL sedang offline.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Simpan Pengaturan
                </button>
                <button
                  type="button"
                  disabled={isTestingWebhook}
                  onClick={handleTestWebhook}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EDF3EF] hover:bg-[#DCE8E0] text-[#355340] border border-[#C6DBD0] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isTestingWebhook ? 'Mengirim Test...' : 'Test Webhook'}</span>
                </button>
              </div>

              {webhookTestResult && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs ${
                    webhookTestResult.ok
                      ? 'bg-[#EDF3EF] border-[#BED9C7] text-[#356346]'
                      : 'bg-[#FDF2F1] border-[#EBC5C1] text-[#A63A32]'
                  }`}
                >
                  <p className="font-bold">
                    {webhookTestResult.ok
                      ? `Test Webhook Berhasil! (HTTP ${webhookTestResult.status})`
                      : 'Test Webhook Gagal Terkirim'}
                  </p>
                  {!webhookTestResult.ok && (
                    <p className="mt-0.5">
                      Detail: {webhookTestResult.error}. Pastikan URL aktif dan mengizinkan permintaan CORS dari browser.
                    </p>
                  )}
                </div>
              )}
            </form>
          </section>

          <section className="xl:col-span-5 rounded-3xl bg-[#242926] text-[#FAF7F2] p-5 sm:p-6 space-y-3 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A8C9B3]">
              Format Payload JSON
            </span>
            <h3 className="font-display text-lg font-semibold">
              Event: order.created &amp; order.status_updated
            </h3>
            <pre className="p-4 rounded-2xl bg-black/30 border border-white/10 text-[11px] leading-relaxed text-[#D8E5DD] overflow-x-auto">
{`{
  "event": "order.created",
  "timestamp": "2026-11-26T08:30:00.000Z",
  "source": "ChillTea Web App",
  "order": {
    "receiptNumber": "#CT-8421",
    "status": "Menunggu Konfirmasi",
    "orderType": "Pickup",
    "customerName": "Nadia Putri",
    "total": 66000,
    "items": [
      {
        "name": "Uji Ceremonial Matcha Latte",
        "quantity": 1,
        "sugarLevel": "Less Sugar (50%)",
        "iceLevel": "Normal Ice",
        "toppings": ["Macchiato Cheese Foam"]
      }
    ]
  }
}`}
            </pre>
          </section>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT MENU */}
      {isMenuModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242926]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF7F2] border border-[#E3DBC9] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5DEC9]">
              <h3 className="font-display text-xl font-semibold text-[#242926]">
                {editingMenuId ? 'Edit Menu Minuman' : 'Tambah Menu Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsMenuModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F2ECE1] flex items-center justify-center text-[#242926] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleMenuSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  Nama Minuman <span className="text-[#B4433A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={menuForm.name}
                  onChange={(e) => setMenuForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Contoh: Kyoto Uji Matcha Cream"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Kategori <span className="text-[#B4433A]">*</span>
                  </label>
                  <input
                    list="chilltea-categories"
                    required
                    value={menuForm.category}
                    onChange={(e) => setMenuForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                  <datalist id="chilltea-categories">
                    {availableCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Harga Dasar (Rp) <span className="text-[#B4433A]">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    required
                    value={menuForm.price}
                    onChange={(e) => setMenuForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="25000"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={menuForm.description}
                  onChange={(e) => setMenuForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Jelaskan karakter rasa dan bahan utama minuman..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Tema Ilustrasi Cup
                  </label>
                  <select
                    value={menuForm.visualTheme}
                    onChange={(e) => setMenuForm((f) => ({ ...f, visualTheme: e.target.value }))}
                    className="w-full px-3 py-2.5 text-xs font-medium rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  >
                    {VISUAL_THEME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Label Highlight (Opsional)
                  </label>
                  <input
                    type="text"
                    value={menuForm.badge}
                    onChange={(e) => setMenuForm((f) => ({ ...f, badge: e.target.value }))}
                    placeholder="Best Seller / Seasonal"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  URL Foto Minuman (Opsional — kosongkan untuk ilustrasi bawaan)
                </label>
                <input
                  type="url"
                  value={menuForm.imageUrl}
                  onChange={(e) => setMenuForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#FFFDF9] border border-[#DDD4C3] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={menuForm.soldOut}
                  onChange={(e) => setMenuForm((f) => ({ ...f, soldOut: e.target.checked }))}
                  className="w-4 h-4 accent-[#5A7D68] rounded"
                />
                <span className="text-xs font-semibold text-[#242926] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-[#A63A32]" />
                  Tandai stok habis (Sold Out)
                </span>
              </label>

              <div className="pt-3 border-t border-[#E5DEC9] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsMenuModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#F2ECE1] text-[#242926] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {editingMenuId ? 'Simpan Perubahan' : 'Tambahkan Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
