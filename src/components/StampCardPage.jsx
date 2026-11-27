import { useState } from 'react'
import { Award, Leaf, Search, Gift, Sparkles, History, PlusCircle, MinusCircle } from 'lucide-react'
import { STAMP_TARGET } from '../data/seedData'
import { normalizePhone, formatDateTime } from '../utils/format'

export default function StampCardPage({ stampsMap, onClaimReward }) {
  const [phoneInput, setPhoneInput] = useState('')

  const cleanPhone = normalizePhone(phoneInput)
  const member = cleanPhone ? stampsMap[cleanPhone] : null
  const stamps = member?.stamps || 0
  const filled = Math.min(stamps, STAMP_TARGET)
  const canClaim = stamps >= STAMP_TARGET
  const history = [...(member?.history || [])].sort((a, b) => new Date(b.date) - new Date(a.date))
  const showResult = cleanPhone.length >= 9

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Lookup Card */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-6 sm:p-8 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#5A7D68]">
          <Award className="w-4 h-4" />
          <span>ChillTea Loyalty Club</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#242926] mt-1">
          Kartu Stempel Digital
        </h1>
        <p className="text-sm text-[#67706A] mt-1.5">
          1 cup minuman = 1 stempel, otomatis bertambah saat pesananmu berstatus <strong>Selesai</strong>. Kumpulkan{' '}
          {STAMP_TARGET} stempel untuk 1 minuman gratis!
        </p>

        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-[#737C76] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Masukkan nomor HP yang dipakai saat memesan"
            aria-label="Nomor HP"
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#FAF7F2] border border-[#DFD7C7] text-sm font-medium text-[#242926] focus:outline-none focus:border-[#5A7D68]"
          />
        </div>
        <p className="text-[11px] text-[#7A837D] mt-2">
          Contoh nomor demo: <button type="button" onClick={() => setPhoneInput('081234567890')} className="font-semibold text-[#4A6B57] underline cursor-pointer">081234567890</button>
        </p>
      </div>

      {showResult && !member && (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-8 text-center">
          <p className="font-display text-lg font-semibold text-[#242926]">Belum ada stempel</p>
          <p className="text-sm text-[#67706A] mt-1">
            Nomor <strong>{cleanPhone}</strong> belum memiliki stempel. Selesaikan pesanan pertamamu untuk mulai mengumpulkan!
          </p>
        </div>
      )}

      {showResult && member && (
        <>
          {/* Visual Stamp Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#242926] via-[#2C352F] to-[#3A4D41] text-[#FAF7F2] p-6 sm:p-8 shadow-lg space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#A8C9B3] font-semibold">
                  Member Card
                </span>
                <h2 className="font-display text-2xl font-semibold mt-0.5">{member.name || 'Pelanggan ChillTea'}</h2>
                <p className="text-xs text-[#C6D1CA] mt-0.5">{cleanPhone}</p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-right">
                <span className="text-[11px] text-[#C6D1CA] block">Saldo Stempel</span>
                <span className="font-display text-2xl font-bold">
                  {stamps} / {STAMP_TARGET}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-3 sm:gap-4 bg-white/5 p-4 sm:p-5 rounded-2xl border border-white/10">
              {Array.from({ length: STAMP_TARGET }).map((_, idx) => {
                const isFilled = idx < filled
                const isRewardSlot = idx === STAMP_TARGET - 1
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center border transition-all ${
                      isFilled
                        ? 'bg-[#6B8E78] border-[#9BC0A8] text-white shadow-sm'
                        : 'bg-[#242926]/55 border-white/15 text-white/40'
                    }`}
                  >
                    {isFilled ? (
                      <Leaf className="w-5 h-5 sm:w-6 sm:h-6" />
                    ) : isRewardSlot ? (
                      <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-[#DFC59B]" />
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
                    )}
                    <span className="text-[10px] mt-1 font-medium">{isRewardSlot ? 'Gratis' : `#${idx + 1}`}</span>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#D5E2D9]">
                <Sparkles className="w-4 h-4 text-[#A8C9B3] shrink-0" />
                <span>
                  {canClaim
                    ? 'Selamat! Kartumu penuh — klaim 1 minuman gratis dan tunjukkan ke kasir.'
                    : `${STAMP_TARGET - stamps} stempel lagi menuju 1 minuman gratis!`}
                </span>
              </div>
              <button
                type="button"
                disabled={!canClaim}
                onClick={() => onClaimReward(cleanPhone)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  canClaim
                    ? 'bg-[#FAF7F2] text-[#242926] hover:bg-white cursor-pointer'
                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                }`}
              >
                <Gift className="w-4 h-4" />
                Klaim Minuman Gratis
              </button>
            </div>
          </div>

          {/* Stamp History */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#242926] mb-3">
              <History className="w-4 h-4 text-[#5A7D68]" />
              <span>Riwayat Perolehan Stempel</span>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-[#6E7771]">Belum ada riwayat.</p>
            ) : (
              <ul className="divide-y divide-[#EFE9DD]">
                {history.map((h) => (
                  <li key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {h.type === 'earn' ? (
                        <PlusCircle className="w-4 h-4 text-[#5A7D68] shrink-0" />
                      ) : (
                        <MinusCircle className="w-4 h-4 text-[#B4433A] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#242926] truncate">
                          {h.type === 'earn' ? 'Stempel diperoleh' : 'Klaim minuman gratis'}
                          {h.receiptNumber ? ` • ${h.receiptNumber}` : ''}
                        </p>
                        <p className="text-[#7A837D]">
                          {h.note ? `${h.note} • ` : ''}
                          {formatDateTime(h.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-bold shrink-0 ${h.type === 'earn' ? 'text-[#4A6B57]' : 'text-[#B4433A]'}`}
                    >
                      {h.type === 'earn' ? '+' : '-'}
                      {h.amount}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}
