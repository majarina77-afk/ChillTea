import {
  Leaf,
  ShoppingBag,
  ShieldCheck,
  Lock,
  Compass,
  Award,
  CupSoda,
  LogOut,
} from 'lucide-react'
import { formatRupiah } from '../utils/format'

const NAV_TABS = [
  { id: 'menu', label: 'Menu', icon: CupSoda },
  { id: 'track', label: 'Lacak Pesanan', icon: Compass },
  { id: 'stamp', label: 'Kartu Stempel', icon: Award },
]

export default function Navbar({
  activeTab,
  onSelectTab,
  cartCount,
  cartSubtotal,
  onOpenCart,
  isAdminUnlocked,
  pendingOrdersCount,
  onAdminClick,
  onAdminLogout,
}) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectTab('menu')}
            className="flex items-center gap-3 text-left group cursor-pointer focus:outline-none"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#242926] text-[#FAF7F2] flex items-center justify-center shadow-sm group-hover:bg-[#5A7D68] transition-colors">
              <Leaf className="w-5 h-5 text-[#A8C9B3] group-hover:text-white transition-colors" />
            </div>
            <div>
              <span className="font-display text-2xl font-semibold tracking-tight text-[#242926] block leading-none">
                ChillTea
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6B8E78] font-semibold mt-1 block">
                Botanical Tea Bar
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center bg-[#F2ECE1] p-1.5 rounded-2xl border border-[#E6DFD2]"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#242926] text-[#FAF7F2] shadow-sm'
                      : 'text-[#4F5852] hover:text-[#242926] hover:bg-[#FAF7F2]/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Right Actions: Cart + Admin Kasir */}
          <div className="flex items-center gap-2.5">
            {activeTab !== 'admin' && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#EDF3EF] hover:bg-[#DFECE3] text-[#242926] border border-[#CFE0D5] transition-all cursor-pointer"
                aria-label="Buka Keranjang"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 text-[#4A6B57]" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#242926] text-[#FAF7F2] text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-[#334239]">
                  {cartCount > 0 ? formatRupiah(cartSubtotal) : 'Keranjang'}
                </span>
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onAdminClick}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#5A7D68] text-white border-[#4A6B57] shadow-sm'
                    : isAdminUnlocked
                      ? 'bg-[#FAF7F2] text-[#242926] border-[#6B8E78] hover:bg-[#EDF3EF]'
                      : 'bg-[#FAF7F2] text-[#242926] border-[#DCD4C4] hover:border-[#242926]'
                }`}
              >
                {isAdminUnlocked ? (
                  <ShieldCheck className="w-4 h-4 text-current" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#6B8E78]" />
                )}
                <span>Admin Kasir</span>
                {pendingOrdersCount > 0 && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                      activeTab === 'admin'
                        ? 'bg-white text-[#242926]'
                        : 'bg-[#6B8E78] text-white'
                    }`}
                  >
                    {pendingOrdersCount}
                  </span>
                )}
              </button>

              {isAdminUnlocked && (
                <button
                  type="button"
                  onClick={onAdminLogout}
                  title="Keluar dari sesi Admin Kasir"
                  className="p-2.5 rounded-xl border border-[#E2DACB] text-[#636B66] hover:text-[#B4433A] hover:border-[#E7C2BE] hover:bg-[#FDF3F2] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="flex md:hidden items-center gap-1.5 pb-3 overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#242926] text-[#FAF7F2]'
                    : 'bg-[#F2ECE1] text-[#555E58] hover:text-[#242926]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
