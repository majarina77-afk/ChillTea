import { useState, useMemo } from 'react'
import { Search, X, Plus, Sparkles, Leaf, Ticket } from 'lucide-react'
import { DEFAULT_CATEGORIES } from '../data/seedData'
import { formatRupiah } from '../utils/format'
import DrinkIllustration from './DrinkIllustration'

export default function MenuPage({ menus, vouchers, onSelectDrink }) {
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set([...DEFAULT_CATEGORIES, ...menus.map((m) => m.category)]))
      .filter(Boolean)
    return ['Semua', ...dynamic]
  }, [menus])

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return menus.filter((item) => {
      const matchCategory = activeCategory === 'Semua' || item.category === activeCategory
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      return matchCategory && matchQuery
    })
  }, [menus, activeCategory, searchQuery])

  const activeVouchers = useMemo(
    () => vouchers.filter((v) => v.active !== false),
    [vouchers],
  )

  return (
    <div className="space-y-8">
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-[#242926] text-[#FAF7F2] px-6 py-8 sm:px-10 sm:py-11 shadow-sm">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#6B8E78]/25 blur-2xl pointer-events-none" />
        <div className="absolute right-20 -bottom-16 w-52 h-52 rounded-full bg-[#D9CBB5]/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5A7D68]/30 border border-[#7FA38D]/35 text-[#CFE3D6] text-xs font-semibold">
              <Leaf className="w-3.5 h-3.5" />
              <span>Freshly Whisked & Cold-Steeped Daily</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] tracking-tight text-[#FAF7F2]">
              Seduhan Teh Artisanal untuk Jeda Tenangmu.
            </h1>
            <p className="text-sm sm:text-base text-[#C8D0CB] max-w-xl leading-relaxed">
              Racik sendiri takaran gula, es batu, hingga pilihan topping favoritmu. Dibuat segar saat pesanan masuk.
            </p>
          </div>

          {activeVouchers.length > 0 && (
            <div className="flex flex-wrap gap-2.5 lg:max-w-sm">
              {activeVouchers.slice(0, 2).map((voucher) => (
                <div
                  key={voucher.id}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2]/10 border border-[#FAF7F2]/15 backdrop-blur-xs"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#B9D8C4]">
                    <Ticket className="w-3.5 h-3.5" />
                    <span>KODE: {voucher.code}</span>
                  </div>
                  <p className="text-[11px] text-[#DCE2DE] mt-0.5">{voucher.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Search & Category Filter Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-[#737C76] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari varian teh, matcha, yuzu..."
              aria-label="Cari minuman"
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#FFFDF9] border border-[#E2DACB] text-sm text-[#242926] placeholder:text-[#969E99] focus:outline-none focus:border-[#5A7D68] shadow-2xs transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Bersihkan pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#737C76] hover:text-[#242926] hover:bg-[#F2ECE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-xs font-medium text-[#6B746E]">
            Menampilkan <strong className="text-[#242926]">{filteredMenus.length}</strong> dari{' '}
            {menus.length} menu minuman
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((category) => {
            const active = activeCategory === category
            const count =
              category === 'Semua'
                ? menus.length
                : menus.filter((m) => m.category === category).length
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#5A7D68] text-white border-[#5A7D68] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#49524C] border-[#E3DBC9] hover:border-[#6B8E78] hover:text-[#242926]'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F1ECE2] text-[#6B746E]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Drink Grid */}
      {filteredMenus.length === 0 ? (
        <div className="py-16 px-6 rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] text-center">
          <p className="font-display text-xl font-semibold text-[#242926]">
            Menu tidak ditemukan
          </p>
          <p className="text-sm text-[#6E7771] mt-1">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('Semua')
              setSearchQuery('')
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#242926] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredMenus.map((drink) => {
            const isSoldOut = Boolean(drink.soldOut)
            return (
              <article
                key={drink.id}
                onClick={() => {
                  if (!isSoldOut) onSelectDrink(drink)
                }}
                className={`group rounded-3xl bg-[#FFFDF9] border border-[#E5DEC9] overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                  isSoldOut
                    ? 'opacity-75'
                    : 'hover:border-[#6B8E78] hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                <div>
                  {/* Drink Visual + Badges */}
                  <div className="relative">
                    <div className={isSoldOut ? 'grayscale-[45%]' : ''}>
                      <DrinkIllustration
                        theme={drink.visualTheme}
                        imageUrl={drink.imageUrl}
                        name={drink.name}
                        className="h-48"
                      />
                    </div>

                    {/* Top Left Highlight Badge */}
                    {drink.badge && !isSoldOut && (
                      <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2]/95 text-[#242926] border border-[#E2DACB] text-[11px] font-semibold shadow-2xs">
                        <Sparkles className="w-3 h-3 text-[#5A7D68]" />
                        {drink.badge}
                      </span>
                    )}

                    {/* Sold Out Badge */}
                    {isSoldOut && (
                      <div className="absolute inset-0 bg-[#242926]/30 flex items-center justify-center">
                        <span className="px-4 py-1.5 rounded-full bg-[#242926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider shadow-md border border-white/15">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info Body */}
                  <div className="p-5 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5A7D68]">
                        {drink.category}
                      </span>
                      {isSoldOut && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#F8E7E5] text-[#A63A32]">
                          Sold Out
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#242926] mt-1 leading-snug">
                      {drink.name}
                    </h3>
                    <p className="text-xs text-[#67706A] mt-1.5 line-clamp-2 leading-relaxed">
                      {drink.description}
                    </p>
                  </div>
                </div>

                {/* Price & CTA Footer */}
                <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-[#7D8680] block">Mulai dari</span>
                    <span className="text-base font-bold text-[#242926]">
                      {formatRupiah(drink.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isSoldOut) onSelectDrink(drink)
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isSoldOut
                        ? 'bg-[#ECE6DA] text-[#8B928D] cursor-not-allowed'
                        : 'bg-[#242926] group-hover:bg-[#5A7D68] text-[#FAF7F2] cursor-pointer shadow-2xs'
                    }`}
                  >
                    {isSoldOut ? (
                      <span>Stok Habis</span>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Racik</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}
