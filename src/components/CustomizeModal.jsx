import { useState, useMemo } from 'react'
import { X, Plus, Minus, Check, Sparkles, Droplets, Snowflake } from 'lucide-react'
import { SUGAR_LEVELS, ICE_LEVELS } from '../data/seedData'
import { formatRupiah } from '../utils/format'
import DrinkIllustration from './DrinkIllustration'

export default function CustomizeModal({ drink, toppings, onClose, onAddToCart }) {
  const [selectedSugar, setSelectedSugar] = useState('Normal Sugar (100%)')
  const [selectedIce, setSelectedIce] = useState('Normal Ice')
  const [selectedToppingIds, setSelectedToppingIds] = useState([])
  const [note, setNote] = useState('')
  const [quantity, setQuantity] = useState(1)

  const chosenToppings = useMemo(() => {
    return toppings.filter((t) => selectedToppingIds.includes(t.id) && t.available !== false)
  }, [toppings, selectedToppingIds])

  const toppingsPrice = useMemo(() => {
    return chosenToppings.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
  }, [chosenToppings])

  const unitTotal = (Number(drink?.price) || 0) + toppingsPrice
  const grandTotal = unitTotal * quantity

  if (!drink) return null

  const toggleTopping = (topping) => {
    if (topping.available === false) return
    setSelectedToppingIds((prev) =>
      prev.includes(topping.id) ? prev.filter((id) => id !== topping.id) : [...prev, topping.id],
    )
  }

  const handleConfirm = (e) => {
    e.preventDefault()
    onAddToCart({
      menuId: drink.id,
      name: drink.name,
      category: drink.category,
      visualTheme: drink.visualTheme,
      imageUrl: drink.imageUrl,
      basePrice: Number(drink.price) || 0,
      sugarLevel: selectedSugar,
      iceLevel: selectedIce,
      toppings: chosenToppings.map((t) => ({
        id: t.id,
        name: t.name,
        price: Number(t.price) || 0,
      })),
      note: note.trim(),
      quantity,
      unitTotal,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#242926]/55 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-drink-title"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E3DBC9] shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#FAF7F2]/90 hover:bg-white text-[#242926] border border-[#DDD5C5] flex items-center justify-center shadow-xs cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Drink Header */}
          <div className="grid grid-cols-1 sm:grid-cols-12 bg-[#F3EDE2] border-b border-[#E5DEC9]">
            <div className="sm:col-span-5">
              <DrinkIllustration
                theme={drink.visualTheme}
                imageUrl={drink.imageUrl}
                name={drink.name}
                className="h-44 sm:h-full min-h-[176px]"
              />
            </div>
            <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#5A7D68]">
                {drink.category}
              </span>
              <h2
                id="customize-drink-title"
                className="font-display text-xl sm:text-2xl font-semibold text-[#242926] mt-1"
              >
                {drink.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A625D] mt-1.5 leading-relaxed">
                {drink.description}
              </p>
              <div className="mt-3 inline-flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#242926]">
                  {formatRupiah(drink.price)}
                </span>
                <span className="text-xs text-[#737C76]">harga dasar / cup</span>
              </div>
            </div>
          </div>

          <form id="customize-form" onSubmit={handleConfirm} className="p-5 sm:p-6 space-y-6">
            {/* Sugar Level */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#242926]">
                  <Droplets className="w-4 h-4 text-[#6B8E78]" />
                  <span>Level Gula</span>
                </label>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E8F0EB] text-[#4A6B57]">
                  Wajib Pilih 1
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUGAR_LEVELS.map((sugar) => {
                  const fullValue = `${sugar.label} (${sugar.sub})`
                  const active = selectedSugar === fullValue
                  return (
                    <button
                      key={sugar.id}
                      type="button"
                      onClick={() => setSelectedSugar(fullValue)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#242926] text-[#FAF7F2] border-[#242926] shadow-xs'
                          : 'bg-[#FFFDF9] text-[#242926] border-[#E3DBC9] hover:border-[#6B8E78]'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">{sugar.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#BFD6C7]' : 'text-[#7A837D]'
                        }`}
                      >
                        {sugar.sub}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Ice Level */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#242926]">
                  <Snowflake className="w-4 h-4 text-[#6B8E78]" />
                  <span>Level Es</span>
                </label>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E8F0EB] text-[#4A6B57]">
                  Wajib Pilih 1
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ICE_LEVELS.map((ice) => {
                  const active = selectedIce === ice.label
                  return (
                    <button
                      key={ice.id}
                      type="button"
                      onClick={() => setSelectedIce(ice.label)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#242926] text-[#FAF7F2] border-[#242926] shadow-xs'
                          : 'bg-[#FFFDF9] text-[#242926] border-[#E3DBC9] hover:border-[#6B8E78]'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">{ice.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#BFD6C7]' : 'text-[#7A837D]'
                        }`}
                      >
                        {ice.sub}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Paid Toppings */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#242926]">
                  <Sparkles className="w-4 h-4 text-[#6B8E78]" />
                  <span>Tambahan Topping</span>
                </label>
                <span className="text-[11px] text-[#6E7771]">Opsional (bisa lebih dari 1)</span>
              </div>

              {toppings.length === 0 ? (
                <p className="text-xs text-[#7A837D] italic">Belum ada opsi topping tersedia.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {toppings.map((topping) => {
                    const checked = selectedToppingIds.includes(topping.id)
                    const unavailable = topping.available === false
                    return (
                      <button
                        key={topping.id}
                        type="button"
                        disabled={unavailable}
                        onClick={() => toggleTopping(topping)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                          unavailable
                            ? 'bg-[#F1ECE2] border-[#E2DACB] opacity-55 cursor-not-allowed'
                            : checked
                              ? 'bg-[#EDF3EF] border-[#5A7D68] text-[#242926] cursor-pointer'
                              : 'bg-[#FFFDF9] border-[#E3DBC9] hover:border-[#6B8E78] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                              checked
                                ? 'bg-[#5A7D68] border-[#5A7D68] text-white'
                                : 'border-[#C6C0B3] bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className="text-xs font-semibold truncate">{topping.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-[#4A6B57] ml-2 shrink-0">
                          {unavailable ? 'Habis' : `+${formatRupiah(topping.price)}`}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Optional Note */}
            <div>
              <label
                htmlFor="drink-note"
                className="block text-xs font-semibold text-[#4A524D] mb-1.5"
              >
                Catatan Racikan (Opsional)
              </label>
              <input
                id="drink-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Es dipisah, sedotan kertas..."
                maxLength={80}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FFFDF9] border border-[#E3DBC9] focus:outline-none focus:border-[#5A7D68] placeholder:text-[#9BA39E]"
              />
            </div>
          </form>
        </div>

        {/* Sticky Footer with Quantity & Automatic Price Calculation */}
        <div className="p-4 sm:p-5 bg-[#FFFDF9] border-t border-[#E5DEC9] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="inline-flex items-center bg-[#F2ECE1] rounded-xl p-1 border border-[#E3DBC9]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#242926] hover:bg-white transition-colors cursor-pointer"
                aria-label="Kurangi jumlah"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center text-sm font-bold text-[#242926]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#242926] hover:bg-white transition-colors cursor-pointer"
                aria-label="Tambah jumlah"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right sm:text-left">
              <div className="text-[11px] text-[#6E7771]">
                {toppingsPrice > 0
                  ? `${formatRupiah(drink.price)} + Topping ${formatRupiah(toppingsPrice)}`
                  : 'Harga per cup'}
              </div>
              <div className="text-xs font-semibold text-[#4A6B57]">
                {formatRupiah(unitTotal)} / cup
              </div>
            </div>
          </div>

          <button
            type="submit"
            form="customize-form"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <span>Tambah ke Keranjang</span>
            <span className="opacity-60">•</span>
            <span>{formatRupiah(grandTotal)}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
