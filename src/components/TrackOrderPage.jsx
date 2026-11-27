import { useState, useMemo } from 'react'
import {
  Search,
  Clock,
  CupSoda,
  PackageCheck,
  CheckCircle2,
  Store,
  Bike,
  Receipt,
  History,
  Trash2,
  Check,
} from 'lucide-react'
import { ORDER_STATUSES } from '../data/seedData'
import { formatRupiah, formatDateTime } from '../utils/format'

const STEP_ICONS = [Clock, CupSoda, PackageCheck, CheckCircle2]

const cleanReceipt = (value = '') => value.toUpperCase().replace(/[^A-Z0-9]/g, '')

function receiptMatches(receiptNumber, query) {
  const rec = cleanReceipt(receiptNumber)
  const q = cleanReceipt(query)
  if (!q) return false
  return rec === q || rec === `CT${q}`
}

function ProgressBar({ status }) {
  const currentIdx = Math.max(0, ORDER_STATUSES.indexOf(status))
  const percent = (currentIdx / (ORDER_STATUSES.length - 1)) * 100

  return (
    <div className="relative pt-1" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} aria-label={`Progres pesanan: ${status}`}>
      {/* Track line between first and last node centers */}
      <div className="absolute top-[21px] left-[12.5%] right-[12.5%] h-1.5 rounded-full bg-[#E5DEC9]">
        <div
          className="h-full rounded-full bg-[#5A7D68] transition-all duration-700 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="relative grid grid-cols-4">
        {ORDER_STATUSES.map((label, idx) => {
          const Icon = STEP_ICONS[idx]
          const done = idx < currentIdx
          const current = idx === currentIdx
          return (
            <div key={label} className="flex flex-col items-center text-center px-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  done
                    ? 'bg-[#5A7D68] border-[#5A7D68] text-white'
                    : current
                      ? 'bg-[#242926] border-[#242926] text-[#FAF7F2] ring-4 ring-[#5A7D68]/25'
                      : 'bg-[#FAF7F2] border-[#DDD5C5] text-[#9AA29D]'
                }`}
              >
                {done ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={`mt-2 text-[11px] sm:text-xs font-semibold leading-tight ${
                  done || current ? 'text-[#242926]' : 'text-[#9AA29D]'
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function TrackOrderPage({
  orders,
  recentReceipts = [],
  initialQuery = '',
  onClearHistory,
}) {
  const [query, setQuery] = useState(initialQuery)

  const history = useMemo(() => {
    return recentReceipts
      .map((receipt) => orders.find((o) => o.receiptNumber === receipt))
      .filter(Boolean)
  }, [recentReceipts, orders])

  const matchedOrders = useMemo(() => {
    if (!query.trim()) return []
    return orders.filter((order) => receiptMatches(order.receiptNumber, query))
  }, [orders, query])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Card */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-6 sm:p-8 shadow-2xs">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#5A7D68]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5A7D68] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5A7D68]" />
            </span>
            Live Tracking
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#242926] mt-1">
            Lacak Pesanan Minumanmu
          </h1>
          <p className="text-sm text-[#67706A] mt-1.5">
            Masukkan nomor resi (contoh: <strong>#CT-8421</strong>) atau pilih dari riwayat pesanan di browser ini. Status
            diperbarui otomatis saat kasir memprosesnya.
          </p>
        </div>

        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-[#737C76] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nomor resi, misal #CT-8421"
            aria-label="Nomor resi pesanan"
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#FAF7F2] border border-[#DFD7C7] text-sm font-medium text-[#242926] focus:outline-none focus:border-[#5A7D68]"
          />
        </div>
      </div>

      {/* Order History in this browser */}
      <div className="rounded-3xl bg-[#F3EDE2]/70 border border-[#E5DEC9] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#242926]">
            <History className="w-4 h-4 text-[#5A7D68]" />
            <span>Riwayat Pesanan Terakhir</span>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A837D] hover:text-[#B4433A] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Bersihkan
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-[#6E7771]">
            Belum ada riwayat. Pesanan yang kamu buat di browser ini akan muncul di sini.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {history.map((ord) => {
              const active = receiptMatches(ord.receiptNumber, query)
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setQuery(ord.receiptNumber)}
                  className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#242926] text-[#FAF7F2] border-[#242926]'
                      : 'bg-[#FFFDF9] border-[#E3DBC9] hover:border-[#6B8E78]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-bold">{ord.receiptNumber}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/15 text-[#CFE3D6]' : 'bg-[#EDF3EF] text-[#3F614C]'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-1 ${active ? 'text-[#C6D1CA]' : 'text-[#6E7771]'}`}>
                    {formatDateTime(ord.createdAt)} • {formatRupiah(ord.total)}
                  </p>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Results */}
      {!query.trim() ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-10 text-center">
          <Receipt className="w-9 h-9 text-[#6B8E78] mx-auto mb-3" />
          <p className="font-display text-lg font-semibold text-[#242926]">Siap Melacak Racikanmu</p>
          <p className="text-xs sm:text-sm text-[#67706A] mt-1">
            Pilih salah satu riwayat di atas atau ketik nomor resi untuk melihat progres peracikan.
          </p>
        </div>
      ) : matchedOrders.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#242926]">Pesanan tidak ditemukan</p>
          <p className="text-sm text-[#67706A] mt-1">
            Pastikan format nomor resi (contoh: <strong>#CT-8421</strong>) sudah benar.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {matchedOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-6 sm:p-7 shadow-2xs space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#ECE5D8]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-2xl font-bold text-[#242926]">
                      {order.receiptNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EDF3EF] text-[#3F614C] border border-[#CBE0D2]">
                      {order.orderType === 'Delivery' ? (
                        <Bike className="w-3.5 h-3.5" />
                      ) : (
                        <Store className="w-3.5 h-3.5" />
                      )}
                      {order.orderType}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E7771] mt-1">
                    Pemesan: <strong className="text-[#242926]">{order.customerName}</strong> •{' '}
                    {formatDateTime(order.createdAt)}
                  </p>
                  {order.orderType === 'Delivery' && order.deliveryAddress && (
                    <p className="text-xs text-[#59625C] mt-1">Alamat: {order.deliveryAddress}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase tracking-wider text-[#7A837D] block">
                    Status Saat Ini
                  </span>
                  <span className="inline-block mt-1 px-3.5 py-1.5 rounded-xl bg-[#242926] text-[#FAF7F2] text-xs font-semibold">
                    {order.status}
                  </span>
                </div>
              </div>

              <ProgressBar status={order.status} />

              {/* Ordered Items + customization details */}
              <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EAE2D3] space-y-3">
                {order.items.map((item, i) => (
                  <div
                    key={`${order.id}-item-${i}`}
                    className="flex items-start justify-between gap-3 text-xs pb-3 last:pb-0 border-b last:border-b-0 border-[#EAE2D3]"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#242926] text-sm">
                        {item.quantity}x {item.name}
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] text-[#4F5852]">
                        <span className="px-2 py-0.5 rounded-md bg-[#F0EADD]">Gula: {item.sugarLevel}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F0EADD]">Es: {item.iceLevel}</span>
                        {item.toppings?.map((t) => (
                          <span key={t.id} className="px-2 py-0.5 rounded-md bg-[#E8F0EB] text-[#3F614C]">
                            + {t.name}
                          </span>
                        ))}
                      </div>
                      {item.note && (
                        <p className="italic text-[#7A837D] mt-1">Catatan: &ldquo;{item.note}&rdquo;</p>
                      )}
                    </div>
                    <span className="font-semibold text-[#242926] shrink-0">
                      {formatRupiah(item.unitTotal * item.quantity)}
                    </span>
                  </div>
                ))}

                <div className="pt-2 border-t border-[#DFD7C7] space-y-1 text-xs text-[#5F6862]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatRupiah(order.subtotal ?? order.total)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#4A6B57] font-semibold">
                      <span>Voucher {order.voucherCode}</span>
                      <span>-{formatRupiah(order.discount)}</span>
                    </div>
                  )}
                  {order.deliveryFee > 0 && (
                    <div className="flex justify-between">
                      <span>Biaya Delivery</span>
                      <span>{formatRupiah(order.deliveryFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-[#242926] pt-1">
                    <span>Total Pembayaran</span>
                    <span>{formatRupiah(order.total)}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
