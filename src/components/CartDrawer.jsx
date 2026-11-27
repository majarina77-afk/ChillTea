import { useState, useMemo } from 'react'
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Store,
  Bike,
  Ticket,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react'
import { formatRupiah, normalizePhone } from '../utils/format'

const DELIVERY_FEE = 8000

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  vouchers,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onTrackReceipt,
}) {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [orderType, setOrderType] = useState('Pickup')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [voucherInput, setVoucherInput] = useState('')
  const [appliedVoucher, setAppliedVoucher] = useState(null)
  const [voucherMessage, setVoucherMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [completedOrder, setCompletedOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0)
  }, [cart])

  // Re-resolve the applied voucher against the live list so edits/deactivation
  // by the admin are respected, and recompute when the cart changes.
  const liveVoucher = useMemo(() => {
    if (!appliedVoucher) return null
    return vouchers.find((v) => v.id === appliedVoucher.id && v.active !== false) || null
  }, [appliedVoucher, vouchers])

  const discount = useMemo(() => {
    if (!liveVoucher) return 0
    if (subtotal < (liveVoucher.minOrder || 0)) return 0
    if (liveVoucher.type === 'percent') {
      const raw = Math.round((subtotal * liveVoucher.value) / 100)
      return liveVoucher.maxDiscount ? Math.min(raw, liveVoucher.maxDiscount) : raw
    }
    return Math.min(liveVoucher.value, subtotal)
  }, [liveVoucher, subtotal])

  const voucherWarning = appliedVoucher
    ? !liveVoucher
      ? `Voucher ${appliedVoucher.code} sudah tidak berlaku.`
      : subtotal < (liveVoucher.minOrder || 0)
        ? `Tambah belanja hingga ${formatRupiah(liveVoucher.minOrder)} agar voucher ${liveVoucher.code} berlaku.`
        : ''
    : ''

  const deliveryFee = orderType === 'Delivery' && cart.length > 0 ? DELIVERY_FEE : 0
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee)

  if (!isOpen) return null

  const handleApplyVoucher = (codeToApply) => {
    const cleanCode = (codeToApply ?? voucherInput).trim().toUpperCase()
    if (!cleanCode) {
      setAppliedVoucher(null)
      setVoucherMessage('')
      return
    }
    const found = vouchers.find(
      (v) => v.active !== false && v.code.toUpperCase() === cleanCode,
    )
    if (!found) {
      setAppliedVoucher(null)
      setVoucherMessage('Kode voucher tidak ditemukan atau tidak aktif.')
      return
    }
    if (subtotal < (found.minOrder || 0)) {
      setAppliedVoucher(null)
      setVoucherMessage(
        `Minimal belanja ${formatRupiah(found.minOrder)} untuk kode ${found.code}.`,
      )
      return
    }
    setAppliedVoucher(found)
    setVoucherInput(found.code)
    setVoucherMessage(`Voucher ${found.code} berhasil diterapkan!`)
  }

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null)
    setVoucherInput('')
    setVoucherMessage('')
  }

  const handleCheckout = (e) => {
    e.preventDefault()
    setFormError('')

    if (cart.length === 0) {
      setFormError('Keranjang masih kosong.')
      return
    }

    const trimmedName = customerName.trim()
    const cleanPhone = normalizePhone(customerPhone)

    if (!trimmedName) {
      setFormError('Mohon isi nama pelanggan terlebih dahulu.')
      return
    }
    if (cleanPhone.length < 9) {
      setFormError('Mohon masukkan nomor HP aktif yang valid (min. 9 digit).')
      return
    }
    if (orderType === 'Delivery' && !deliveryAddress.trim()) {
      setFormError('Mohon lengkapi alamat pengiriman untuk pesanan Delivery.')
      return
    }

    const created = onPlaceOrder({
      customerName: trimmedName,
      customerPhone: cleanPhone,
      orderType,
      deliveryAddress: orderType === 'Delivery' ? deliveryAddress.trim() : '',
      subtotal,
      discount,
      voucherCode: discount > 0 && liveVoucher ? liveVoucher.code : '',
      deliveryFee,
      total: grandTotal,
    })

    setCompletedOrder(created)
    setAppliedVoucher(null)
    setVoucherInput('')
    setVoucherMessage('')
  }

  const handleCopyReceipt = async () => {
    if (!completedOrder?.receiptNumber) return
    try {
      await navigator.clipboard.writeText(completedOrder.receiptNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard permission fallback
    }
  }

  const handleCloseDrawer = () => {
    setCompletedOrder(null)
    setFormError('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#242926]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Pesanan"
    >
      <div className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-l border-[#E3DBC9] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-[#F3EDE2] border-b border-[#E5DEC9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#242926] text-[#FAF7F2] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#A8C9B3]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#242926] leading-tight">
                {completedOrder ? 'Pesanan Diterima' : 'Keranjang Racikan'}
              </h2>
              <p className="text-xs text-[#6B746E]">
                {completedOrder
                  ? 'Simpan nomor resi Anda untuk melacak status'
                  : `${cart.reduce((s, i) => s + i.quantity, 0)} cup siap dipesan`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="w-8 h-8 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#DCD4C4] flex items-center justify-center text-[#242926] cursor-pointer"
            aria-label="Tutup Keranjang"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Completed Order Receipt View */}
        {completedOrder ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="p-6 rounded-3xl bg-[#EDF3EF] border border-[#C8DDD0] text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#5A7D68] text-white flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A6B57]">
                    Nomor Resi Pesanan
                  </span>
                  <div className="mt-1 flex items-center justify-center gap-2">
                    <span className="font-display text-3xl font-bold text-[#242926] tracking-tight">
                      {completedOrder.receiptNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyReceipt}
                      className="p-2 rounded-lg bg-white/80 hover:bg-white border border-[#C8DDD0] text-[#242926] cursor-pointer"
                      title="Salin nomor resi"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-[#4A6B57]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#4F5B53] leading-relaxed">
                  Terima kasih, <strong>{completedOrder.customerName}</strong>! Pesanan{' '}
                  <strong>{completedOrder.orderType}</strong> Anda sedang menunggu konfirmasi kasir.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E5DEC9] space-y-3 text-xs">
                <div className="flex justify-between text-[#5A625D]">
                  <span>Status Awal</span>
                  <span className="font-semibold text-[#5A7D68]">{completedOrder.status}</span>
                </div>
                <div className="flex justify-between text-[#5A625D]">
                  <span>Nomor HP (Stempel Loyalitas)</span>
                  <span className="font-semibold text-[#242926]">
                    {completedOrder.customerPhone}
                  </span>
                </div>
                <div className="flex justify-between text-[#5A625D]">
                  <span>Tipe Pesanan</span>
                  <span className="font-semibold text-[#242926]">{completedOrder.orderType}</span>
                </div>
                <div className="pt-2 border-t border-[#ECE5D8] flex justify-between text-sm font-bold text-[#242926]">
                  <span>Total Pembayaran</span>
                  <span>{formatRupiah(completedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const receipt = completedOrder.receiptNumber
                  setCompletedOrder(null)
                  onTrackReceipt(receipt)
                }}
                className="w-full py-3.5 px-5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lacak Pesanan Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-3 px-5 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DFD0] text-[#242926] text-xs font-semibold transition-colors cursor-pointer"
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          /* Empty Cart View */
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-3xl bg-[#EFE9DD] border border-[#E3DBC9] flex items-center justify-center text-[#6B8E78] mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-semibold text-[#242926]">
              Keranjang Masih Kosong
            </h3>
            <p className="text-sm text-[#6E7771] mt-1.5 max-w-xs leading-relaxed">
              Pilih minuman teh favoritmu dari katalog dan atur level gula, es, serta topping sesuai selera.
            </p>
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="mt-6 px-5 py-2.5 rounded-xl bg-[#242926] text-[#FAF7F2] text-xs font-semibold hover:bg-[#5A7D68] transition-colors cursor-pointer"
            >
              Jelajahi Menu
            </button>
          </div>
        ) : (
          /* Active Cart Items + Checkout Form */
          <div className="flex-1 overflow-y-auto divide-y divide-[#E7E0D2]">
            {/* Item List */}
            <div className="p-5 space-y-3.5">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E5DEC9] shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#242926] leading-snug">{item.name}</h4>
                      <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-[#5B645E]">
                        <span className="px-2 py-0.5 rounded-md bg-[#F3EDE2]">{item.sugarLevel}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F3EDE2]">{item.iceLevel}</span>
                      </div>
                      {item.toppings?.length > 0 && (
                        <p className="mt-1.5 text-[11px] text-[#4A6B57] font-medium">
                          + {item.toppings.map((t) => t.name).join(', ')}
                        </p>
                      )}
                      {item.note && (
                        <p className="mt-1 text-[11px] italic text-[#7A837D]">
                          Catatan: &ldquo;{item.note}&rdquo;
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      aria-label={`Hapus ${item.name}`}
                      className="p-1.5 rounded-lg text-[#8A928D] hover:text-[#B4433A] hover:bg-[#FDF2F1] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE0] flex items-center justify-between">
                    <div className="inline-flex items-center bg-[#F2ECE1] rounded-lg p-0.5 border border-[#E3DBC9]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, item.quantity - 1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[#242926] hover:bg-white cursor-pointer"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold text-[#242926]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, item.quantity + 1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[#242926] hover:bg-white cursor-pointer"
                        aria-label="Tambah jumlah"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-[#242926]">
                        {formatRupiah(item.unitTotal * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Voucher Section */}
            <div className="p-5 bg-[#FAF7F2] space-y-2.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#242926]">
                <Ticket className="w-3.5 h-3.5 text-[#6B8E78]" />
                <span>Kode Voucher Promo</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                  placeholder="Contoh: CHILLHEMAT"
                  className="flex-1 px-3 py-2 text-xs font-semibold uppercase rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] focus:outline-none focus:border-[#5A7D68]"
                />
                {appliedVoucher ? (
                  <button
                    type="button"
                    onClick={handleRemoveVoucher}
                    className="px-3.5 py-2 rounded-xl bg-[#F8E7E5] text-[#A63A32] text-xs font-semibold cursor-pointer"
                  >
                    Lepas
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher()}
                    className="px-3.5 py-2 rounded-xl bg-[#EDF3EF] hover:bg-[#DCE8E0] text-[#355340] border border-[#C6DBD0] text-xs font-semibold cursor-pointer"
                  >
                    Pakai
                  </button>
                )}
              </div>

              {vouchers.length > 0 && !appliedVoucher && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {vouchers
                    .filter((v) => v.active !== false)
                    .map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleApplyVoucher(v.code)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#F2ECE1] hover:bg-[#E6DFD1] text-[#49524C] font-medium cursor-pointer transition-colors"
                        title={v.description}
                      >
                        Pakai <strong>{v.code}</strong>
                      </button>
                    ))}
                </div>
              )}

              {voucherWarning ? (
                <p className="text-[11px] font-medium text-[#B4433A]">{voucherWarning}</p>
              ) : (
                voucherMessage && (
                  <p
                    className={`text-[11px] font-medium ${
                      appliedVoucher ? 'text-[#4A6B57]' : 'text-[#B4433A]'
                    }`}
                  >
                    {voucherMessage}
                    {appliedVoucher && discount > 0 ? ` Hemat ${formatRupiah(discount)}.` : ''}
                  </p>
                )
              )}
            </div>

            {/* Customer Checkout Form */}
            <form id="checkout-form" onSubmit={handleCheckout} className="p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5A7D68]">
                Detail Pemesan
              </h3>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  Nama Pelanggan <span className="text-[#B4433A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] focus:outline-none focus:border-[#5A7D68]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1">
                  Nomor WhatsApp / HP <span className="text-[#B4433A]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] focus:outline-none focus:border-[#5A7D68]"
                />
                <p className="text-[11px] text-[#7A837D] mt-1">
                  Otomatis mengumpulkan stempel loyalitas untuk setiap cup pesanan.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#242926] mb-1.5">
                  Tipe Pesanan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType('Pickup')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      orderType === 'Pickup'
                        ? 'bg-[#242926] text-[#FAF7F2] border-[#242926]'
                        : 'bg-[#FFFDF9] text-[#242926] border-[#E3DBC9] hover:border-[#6B8E78]'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>Pickup (Ambil)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('Delivery')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      orderType === 'Delivery'
                        ? 'bg-[#242926] text-[#FAF7F2] border-[#242926]'
                        : 'bg-[#FFFDF9] text-[#242926] border-[#E3DBC9] hover:border-[#6B8E78]'
                    }`}
                  >
                    <Bike className="w-4 h-4" />
                    <span>Delivery (+8rb)</span>
                  </button>
                </div>
              </div>

              {orderType === 'Delivery' && (
                <div>
                  <label className="block text-xs font-semibold text-[#242926] mb-1">
                    Alamat Pengiriman Lengkap <span className="text-[#B4433A]">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah/gedung, patokan..."
                    className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] focus:outline-none focus:border-[#5A7D68]"
                  />
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-xl bg-[#FDF2F1] border border-[#EBC5C1] text-xs font-medium text-[#B4433A]">
                  {formError}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Sticky Checkout Summary Footer */}
        {!completedOrder && cart.length > 0 && (
          <div className="p-5 bg-[#FFFDF9] border-t border-[#E5DEC9] space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#5F6862]">
                <span>Subtotal Minuman</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4A6B57] font-semibold">
                  <span>Diskon Voucher ({liveVoucher?.code})</span>
                  <span>-{formatRupiah(discount)}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-[#5F6862]">
                  <span>Biaya Kurir Delivery</span>
                  <span>{formatRupiah(deliveryFee)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#ECE5D8] flex justify-between text-base font-bold text-[#242926]">
                <span>Total Bayar</span>
                <span>{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3.5 px-5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Buat Pesanan • {formatRupiah(grandTotal)}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
