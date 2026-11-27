import { useState, useMemo, useEffect } from 'react'
import {
  STORAGE_KEYS,
  INITIAL_MENUS,
  INITIAL_TOPPINGS,
  INITIAL_VOUCHERS,
  INITIAL_ORDERS,
  INITIAL_STAMPS,
  INITIAL_RECENT_RECEIPTS,
  INITIAL_WEBHOOK_CONFIG,
  STAMP_TARGET,
} from './data/seedData'
import { migrateVouchers, migrateOrders, migrateStamps } from './utils/migrations'
import { sendWebhookNotification } from './utils/webhook'
import {
  fetchAndSeedAll,
  subscribeToChillTeaTables,
  upsertProductToSupabase,
  deleteProductFromSupabase,
  updateProductSoldOutInSupabase,
  upsertToppingToSupabase,
  deleteToppingFromSupabase,
  updateToppingAvailableInSupabase,
  upsertVoucherToSupabase,
  deleteVoucherFromSupabase,
  updateVoucherActiveInSupabase,
  createOrderInSupabase,
  updateOrderStatusInSupabase,
  deleteOrderFromSupabase,
  reseedAllInSupabase,
} from './lib/supabaseDb'
import {
  useLocalStorageData,
  generateReceiptNumber,
  normalizePhone,
  formatRupiah,
} from './utils/format'
import Navbar from './components/Navbar'
import MenuPage from './components/MenuPage'
import TrackOrderPage from './components/TrackOrderPage'
import StampCardPage from './components/StampCardPage'
import CustomizeModal from './components/CustomizeModal'
import CartDrawer from './components/CartDrawer'
import PinModal from './components/PinModal'
import AdminDashboard from './components/AdminDashboard'
import { CheckCircle2, ShoppingBag } from 'lucide-react'

export default function App() {
  // Persistent localStorage State with Initial Seed Data
  const [menus, setMenus] = useLocalStorageData(STORAGE_KEYS.MENUS, INITIAL_MENUS)
  const [toppings, setToppings] = useLocalStorageData(STORAGE_KEYS.TOPPINGS, INITIAL_TOPPINGS)
  const [vouchers, setVouchers] = useLocalStorageData(
    STORAGE_KEYS.VOUCHERS,
    INITIAL_VOUCHERS,
    migrateVouchers,
  )
  const [orders, setOrders] = useLocalStorageData(STORAGE_KEYS.ORDERS, INITIAL_ORDERS, migrateOrders)
  const [stampsMap, setStampsMap] = useLocalStorageData(
    STORAGE_KEYS.STAMPS,
    INITIAL_STAMPS,
    migrateStamps,
  )
  const [recentReceipts, setRecentReceipts] = useLocalStorageData(
    STORAGE_KEYS.RECENT_RECEIPTS,
    INITIAL_RECENT_RECEIPTS,
  )
  const [webhookConfig, setWebhookConfig] = useLocalStorageData(
    STORAGE_KEYS.WEBHOOK,
    INITIAL_WEBHOOK_CONFIG,
  )

  // Session UI State
  const [activeTab, setActiveTab] = useState('menu') // 'menu' | 'track' | 'stamp' | 'admin'
  const [selectedDrink, setSelectedDrink] = useState(null)
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false)
  const [trackingQuery, setTrackingQuery] = useState('')
  const [toast, setToast] = useState(null)

  // Initial Sync & Auto-Seed with Supabase + Realtime Subscription
  useEffect(() => {
    let active = true

    const initSupabase = async () => {
      const result = await fetchAndSeedAll()
      if (!active || !result.connected) return

      if (result.products) setMenus(result.products)
      if (result.toppings) setToppings(result.toppings)
      if (result.vouchers) setVouchers(result.vouchers)
      if (result.orders && result.orders.length > 0) {
        setOrders(result.orders)
      }
    }

    void initSupabase()

    const unsubscribe = subscribeToChillTeaTables({
      onProducts: (data) => active && setMenus(data),
      onToppings: (data) => active && setToppings(data),
      onVouchers: (data) => active && setVouchers(data),
      onOrders: (data) => active && setOrders(data),
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [setMenus, setToppings, setVouchers, setOrders])

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => {
      setToast((current) => (current === message ? null : current))
    }, 2800)
  }

  // Cart Calculations
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0),
    [cart],
  )
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Selesai').length,
    [orders],
  )

  // Cart Operations
  const handleAddToCart = (configuredItem) => {
    const toppingSignature = configuredItem.toppings
      .map((t) => t.id)
      .sort()
      .join(',')
    const signature = `${configuredItem.menuId}|${configuredItem.sugarLevel}|${configuredItem.iceLevel}|${toppingSignature}|${configuredItem.note}`

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.signature === signature)
      if (existingIndex > -1) {
        const updated = [...prev]
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + configuredItem.quantity,
        }
        return updated
      }
      return [
        ...prev,
        {
          ...configuredItem,
          signature,
          cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ]
    })

    setSelectedDrink(null)
    setIsCartOpen(true)
    showToast(`${configuredItem.name} ditambahkan ke keranjang`)
  }

  const handleUpdateCartQty = (cartItemId, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId))
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: nextQty } : item,
      ),
    )
  }

  const handleRemoveCartItem = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId))
  }

  // Place Order & Generate #CT-XXXX
  const handlePlaceOrder = (checkoutPayload) => {
    const receiptNumber = generateReceiptNumber(orders)

    const newOrder = {
      id: `ord-${Date.now()}`,
      receiptNumber,
      customerName: checkoutPayload.customerName,
      customerPhone: checkoutPayload.customerPhone,
      orderType: checkoutPayload.orderType,
      deliveryAddress: checkoutPayload.deliveryAddress,
      status: 'Menunggu Konfirmasi',
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal: checkoutPayload.subtotal,
      discount: checkoutPayload.discount,
      voucherCode: checkoutPayload.voucherCode,
      deliveryFee: checkoutPayload.deliveryFee,
      total: checkoutPayload.total,
      // Stamps are granted only once, when the cashier marks the order "Selesai"
      stampsAwarded: false,
    }

    setOrders((prev) => [newOrder, ...prev])
    setRecentReceipts((prev) => [receiptNumber, ...prev.filter((r) => r !== receiptNumber)].slice(0, 10))
    void createOrderInSupabase(newOrder)
    void sendWebhookNotification(webhookConfig, 'order.created', newOrder)

    setCart([])
    showToast(`Pesanan ${receiptNumber} berhasil dibuat!`)
    return newOrder
  }

  // Admin Navigation & Auth
  const handleAdminClick = () => {
    if (isAdminUnlocked) {
      setActiveTab('admin')
    } else {
      setIsPinModalOpen(true)
    }
  }

  const handleAdminLogout = () => {
    setIsAdminUnlocked(false)
    if (activeTab === 'admin') {
      setActiveTab('menu')
    }
    showToast('Sesi Admin Kasir ditutup')
  }

  // Admin Order Queue Actions
  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    const target = orders.find((o) => o.id === orderId)
    if (!target) return

    // 1 cup = 1 stamp, granted once per order when it becomes "Selesai"
    const shouldAward = nextStatus === 'Selesai' && !target.stampsAwarded
    const phone = normalizePhone(target.customerPhone)
    const cups = target.items.reduce((sum, item) => sum + item.quantity, 0)

    const updatedOrder = {
      ...target,
      status: nextStatus,
      stampsAwarded: target.stampsAwarded || shouldAward,
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? updatedOrder : order)),
    )

    void updateOrderStatusInSupabase(orderId, updatedOrder.status)
    void sendWebhookNotification(webhookConfig, 'order.status_updated', updatedOrder)

    if (shouldAward && phone && cups > 0) {
      const now = new Date().toISOString()
      setStampsMap((prev) => {
        const current = prev[phone] || { phone, name: target.customerName, stamps: 0, history: [] }
        return {
          ...prev,
          [phone]: {
            ...current,
            phone,
            name: target.customerName || current.name,
            stamps: (current.stamps || 0) + cups,
            updatedAt: now,
            history: [
              ...(current.history || []),
              {
                id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                type: 'earn',
                amount: cups,
                receiptNumber: target.receiptNumber,
                note: `${cups} cup selesai`,
                date: now,
              },
            ],
          },
        }
      })
      showToast(`Status "Selesai" • +${cups} stempel untuk ${phone}`)
    } else {
      showToast(`Status pesanan diperbarui ke "${nextStatus}"`)
    }
  }

  const handleClaimReward = (phone) => {
    const record = stampsMap[phone]
    if (!record || (record.stamps || 0) < STAMP_TARGET) return
    const now = new Date().toISOString()
    setStampsMap((prev) => {
      const current = prev[phone]
      if (!current || (current.stamps || 0) < STAMP_TARGET) return prev
      return {
        ...prev,
        [phone]: {
          ...current,
          stamps: current.stamps - STAMP_TARGET,
          updatedAt: now,
          history: [
            ...(current.history || []),
            {
              id: `h-${Date.now()}`,
              type: 'redeem',
              amount: STAMP_TARGET,
              receiptNumber: '',
              note: '1 minuman gratis',
              date: now,
            },
          ],
        },
      }
    })
    showToast('Klaim berhasil! Tunjukkan layar ini ke kasir untuk minuman gratis')
  }

  // Admin Voucher CRUD Actions
  const handleSaveVoucher = (voucherData) => {
    setVouchers((prev) => {
      const exists = prev.some((v) => v.id === voucherData.id)
      return exists
        ? prev.map((v) => (v.id === voucherData.id ? voucherData : v))
        : [...prev, voucherData]
    })
    void upsertVoucherToSupabase(voucherData)
    showToast(`Voucher ${voucherData.code} berhasil disimpan`)
  }

  const handleDeleteVoucher = (voucherId) => {
    const target = vouchers.find((v) => v.id === voucherId)
    setVouchers((prev) => prev.filter((v) => v.id !== voucherId))
    void deleteVoucherFromSupabase(target?.code || voucherId)
    showToast('Voucher berhasil dihapus')
  }

  const handleToggleVoucher = (voucherId) => {
    const target = vouchers.find((v) => v.id === voucherId)
    const nextActive = target ? target.active === false : true
    setVouchers((prev) =>
      prev.map((v) => (v.id === voucherId ? { ...v, active: nextActive } : v)),
    )
    void updateVoucherActiveInSupabase(target?.code || voucherId, nextActive)
  }

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId))
    void deleteOrderFromSupabase(orderId)
    showToast('Pesanan dihapus dari daftar')
  }

  // Admin Menu CRUD Actions
  const handleSaveMenu = (menuData) => {
    setMenus((prev) => {
      const exists = prev.some((m) => m.id === menuData.id)
      if (exists) {
        return prev.map((m) => (m.id === menuData.id ? menuData : m))
      }
      return [menuData, ...prev]
    })
    void upsertProductToSupabase(menuData)
    showToast(`Menu "${menuData.name}" berhasil disimpan`)
  }

  const handleDeleteMenu = (menuId) => {
    setMenus((prev) => prev.filter((m) => m.id !== menuId))
    void deleteProductFromSupabase(menuId)
    showToast('Menu berhasil dihapus')
  }

  const handleToggleMenuSoldOut = (menuId) => {
    const target = menus.find((m) => m.id === menuId)
    const nextSoldOut = target ? !target.soldOut : true
    setMenus((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, soldOut: nextSoldOut } : m)),
    )
    void updateProductSoldOutInSupabase(menuId, nextSoldOut)
  }

  // Admin Topping CRUD Actions
  const handleSaveTopping = (toppingData) => {
    setToppings((prev) => {
      const exists = prev.some((t) => t.id === toppingData.id)
      if (exists) {
        return prev.map((t) => (t.id === toppingData.id ? toppingData : t))
      }
      return [...prev, toppingData]
    })
    void upsertToppingToSupabase(toppingData)
    showToast(`Topping "${toppingData.name}" berhasil disimpan`)
  }

  const handleDeleteTopping = (toppingId) => {
    setToppings((prev) => prev.filter((t) => t.id !== toppingId))
    void deleteToppingFromSupabase(toppingId)
    showToast('Topping berhasil dihapus')
  }

  const handleToggleToppingAvailable = (toppingId) => {
    const target = toppings.find((t) => t.id === toppingId)
    const nextAvailable = target ? target.available === false : true
    setToppings((prev) =>
      prev.map((t) =>
        t.id === toppingId ? { ...t, available: nextAvailable } : t,
      ),
    )
    void updateToppingAvailableInSupabase(toppingId, nextAvailable)
  }

  const handleResetSeedData = () => {
    setMenus(INITIAL_MENUS)
    setToppings(INITIAL_TOPPINGS)
    setVouchers(INITIAL_VOUCHERS)
    setOrders(INITIAL_ORDERS)
    setStampsMap(migrateStamps(INITIAL_STAMPS))
    setRecentReceipts(INITIAL_RECENT_RECEIPTS)
    void reseedAllInSupabase()
    showToast('Data berhasil dikembalikan ke pengaturan awal')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#242926]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        isAdminUnlocked={isAdminUnlocked}
        pendingOrdersCount={pendingOrdersCount}
        onAdminClick={handleAdminClick}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'menu' && (
          <MenuPage
            menus={menus}
            vouchers={vouchers}
            onSelectDrink={(drink) => setSelectedDrink(drink)}
          />
        )}

        {activeTab === 'track' && (
          <TrackOrderPage
            key={trackingQuery}
            orders={orders}
            recentReceipts={recentReceipts}
            initialQuery={trackingQuery}
            onClearHistory={() => setRecentReceipts([])}
          />
        )}

        {activeTab === 'stamp' && (
          <StampCardPage stampsMap={stampsMap} onClaimReward={handleClaimReward} />
        )}

        {activeTab === 'admin' && isAdminUnlocked && (
          <AdminDashboard
            orders={orders}
            menus={menus}
            toppings={toppings}
            vouchers={vouchers}
            webhookConfig={webhookConfig}
            onSaveWebhookConfig={(nextConfig) => {
              setWebhookConfig(nextConfig)
              showToast('Pengaturan Webhook disimpan')
            }}
            onSaveVoucher={handleSaveVoucher}
            onDeleteVoucher={handleDeleteVoucher}
            onToggleVoucher={handleToggleVoucher}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onSaveMenu={handleSaveMenu}
            onDeleteMenu={handleDeleteMenu}
            onToggleMenuSoldOut={handleToggleMenuSoldOut}
            onSaveTopping={handleSaveTopping}
            onDeleteTopping={handleDeleteTopping}
            onToggleToppingAvailable={handleToggleToppingAvailable}
            onResetSeedData={handleResetSeedData}
          />
        )}
      </main>

      {/* Mobile Floating Cart Pill when items exist */}
      {activeTab === 'menu' && cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-5 inset-x-4 sm:hidden z-30">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#242926] text-[#FAF7F2] shadow-xl flex items-center justify-between text-sm font-semibold cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#A8C9B3]" />
              <span>{cartCount} Cup di Keranjang</span>
            </div>
            <span>{formatRupiah(cartSubtotal)}</span>
          </button>
        </div>
      )}

      {/* Subtle Footer */}
      <footer className="border-t border-[#E6DFD1] bg-[#F5EFE4]/70 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6E7771]">
          <span>
            <strong className="font-display text-[#242926]">ChillTea</strong> — Artisan Botanical Tea Bar
          </span>
          <span>Seduhan segar dengan bahan alami pilihan setiap hari</span>
        </div>
      </footer>

      {/* Drink Customization Modal */}
      {selectedDrink && (
        <CustomizeModal
          drink={selectedDrink}
          toppings={toppings}
          onClose={() => setSelectedDrink(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        vouchers={vouchers}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onTrackReceipt={(receiptNo) => {
          setIsCartOpen(false)
          setTrackingQuery(receiptNo)
          setActiveTab('track')
        }}
      />

      {/* Admin Kasir PIN Login Modal */}
      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={() => {
          setIsPinModalOpen(false)
          setIsAdminUnlocked(true)
          setActiveTab('admin')
          showToast('Selamat datang di Dashboard Admin Kasir')
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 hidden sm:flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#242926] text-[#FAF7F2] text-xs font-semibold shadow-xl border border-white/10">
          <CheckCircle2 className="w-4 h-4 text-[#88B899] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
