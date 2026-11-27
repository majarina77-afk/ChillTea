export const STORAGE_KEYS = {
  MENUS: 'chilltea_menus_v1',
  TOPPINGS: 'chilltea_toppings_v1',
  VOUCHERS: 'chilltea_vouchers_v1',
  ORDERS: 'chilltea_orders_v1',
  STAMPS: 'chilltea_stamps_v1',
  RECENT_RECEIPTS: 'chilltea_recent_receipts_v1',
  WEBHOOK: 'chilltea_webhook_v1',
}

export const INITIAL_WEBHOOK_CONFIG = {
  url: '',
  enabled: false,
  lastTestedAt: null,
  lastTestStatus: '',
}

export const ADMIN_DEFAULT_PIN = '1234'

export const DEFAULT_CATEGORIES = [
  'Signature Milk Tea',
  'Matcha & Latte',
  'Pure & Brewed Tea',
  'Fruit & Refreshers',
]

export const SUGAR_LEVELS = [
  { id: 'no-sugar', label: 'No Sugar', sub: '0%' },
  { id: 'less-sugar', label: 'Less Sugar', sub: '50%' },
  { id: 'normal-sugar', label: 'Normal Sugar', sub: '100%' },
  { id: 'extra-sugar', label: 'Extra Sugar', sub: '120%' },
]

export const ICE_LEVELS = [
  { id: 'no-ice', label: 'No Ice', sub: 'Tanpa Es' },
  { id: 'less-ice', label: 'Less Ice', sub: 'Sedikit Es' },
  { id: 'normal-ice', label: 'Normal Ice', sub: 'Takaran Pas' },
  { id: 'extra-ice', label: 'Extra Ice', sub: 'Ekstra Dingin' },
]

export const ORDER_STATUSES = [
  'Menunggu Konfirmasi',
  'Sedang Diracik',
  'Siap Diambil',
  'Selesai',
]

export const VISUAL_THEME_OPTIONS = [
  { value: 'matcha', label: 'Matcha Botanical (Hijau Sage)' },
  { value: 'earl-grey', label: 'Classic Milk Tea (Krem Karamel)' },
  { value: 'brown-sugar', label: 'Roasted Boba (Gula Aren)' },
  { value: 'jasmine-milk', label: 'Silk Jasmine (Hijau Muda Lembut)' },
  { value: 'hojicha', label: 'Hojicha Latte (Cokelat Panggang)' },
  { value: 'strawberry-matcha', label: 'Berry Matcha Layer (Pink & Hijau)' },
  { value: 'oolong', label: 'Golden Oolong Brew (Keemasan)' },
  { value: 'emerald-tea', label: 'Pure Green Tea (Hijau Jernih)' },
  { value: 'yuzu', label: 'Citrus Yuzu Honey (Kuning Cerah)' },
  { value: 'lychee-rose', label: 'Floral Rose Berry (Merah Muda)' },
]

export const INITIAL_MENUS = [
  {
    id: 'menu-1',
    name: 'Royal Earl Grey Milk Tea',
    category: 'Signature Milk Tea',
    price: 24000,
    description: 'Seduhan daun teh hitam bergamot klasik dengan susu segar creamy dan aroma vanila lembut.',
    badge: 'Best Seller',
    soldOut: false,
    visualTheme: 'earl-grey',
    imageUrl: '',
  },
  {
    id: 'menu-2',
    name: 'Okinawa Roasted Brown Boba',
    category: 'Signature Milk Tea',
    price: 27000,
    description: 'Milk tea panggang khas Okinawa berpadu karamel gula aren hangat yang legit dan smoky.',
    badge: 'Favorit',
    soldOut: false,
    visualTheme: 'brown-sugar',
    imageUrl: '',
  },
  {
    id: 'menu-3',
    name: 'Silk Jasmine Milk Tea',
    category: 'Signature Milk Tea',
    price: 23000,
    description: 'Teh hijau melati pilihan yang harum dengan tekstur susu silky yang ringan di lidah.',
    badge: '',
    soldOut: false,
    visualTheme: 'jasmine-milk',
    imageUrl: '',
  },
  {
    id: 'menu-4',
    name: 'Uji Ceremonial Matcha Latte',
    category: 'Matcha & Latte',
    price: 29000,
    description: 'Matcha Jepang grade seremonial dikocok hangat di atas susu dingin bertekstur velvety.',
    badge: 'Signature',
    soldOut: false,
    visualTheme: 'matcha',
    imageUrl: '',
  },
  {
    id: 'menu-5',
    name: 'Hojicha Roasted Oat Latte',
    category: 'Matcha & Latte',
    price: 28000,
    description: 'Teh hijau panggang Jepang bernuansa nutty dan cokelat lembut dengan oat milk pilihan.',
    badge: '',
    soldOut: false,
    visualTheme: 'hojicha',
    imageUrl: '',
  },
  {
    id: 'menu-6',
    name: 'Strawberry Matcha Cloud',
    category: 'Matcha & Latte',
    price: 31000,
    description: 'Lapisan puree stroberi segar, susu creamy, dan whisked Uji matcha yang kontras memikat.',
    badge: 'Seasonal',
    soldOut: true,
    visualTheme: 'strawberry-matcha',
    imageUrl: '',
  },
  {
    id: 'menu-7',
    name: 'Osmanthus Oolong Cold Brew',
    category: 'Pure & Brewed Tea',
    price: 21000,
    description: 'Seduhan dingin 12 jam teh oolong pegunungan dengan taburan kelopak bunga osmanthus wangi.',
    badge: 'Low Calorie',
    soldOut: false,
    visualTheme: 'oolong',
    imageUrl: '',
  },
  {
    id: 'menu-8',
    name: 'Emerald Jasmine Pure Tea',
    category: 'Pure & Brewed Tea',
    price: 19000,
    description: 'Teh daun melati murni yang jernih, menyegarkan, dan menenangkan tanpa tambahan susu.',
    badge: '',
    soldOut: false,
    visualTheme: 'emerald-tea',
    imageUrl: '',
  },
  {
    id: 'menu-9',
    name: 'Yuzu Honey Citron Breeze',
    category: 'Fruit & Refreshers',
    price: 26000,
    description: 'Perpaduan jeruk yuzu Jepang, madu hutan murni, dan green tea dingin yang cerah menyegarkan.',
    badge: 'Refreshing',
    soldOut: false,
    visualTheme: 'yuzu',
    imageUrl: '',
  },
  {
    id: 'menu-10',
    name: 'Lychee Rose Botanical Tea',
    category: 'Fruit & Refreshers',
    price: 26000,
    description: 'Buah leci utuh yang manis berpadu seduhan teh hitam floral dengan sentuhan kelopak mawar.',
    badge: '',
    soldOut: false,
    visualTheme: 'lychee-rose',
    imageUrl: '',
  },
]

export const INITIAL_TOPPINGS = [
  {
    id: 'top-1',
    name: 'Golden Honey Boba',
    price: 4000,
    available: true,
  },
  {
    id: 'top-2',
    name: 'Macchiato Cheese Foam',
    price: 6000,
    available: true,
  },
  {
    id: 'top-3',
    name: 'Herbal Grass Jelly',
    price: 4000,
    available: true,
  },
  {
    id: 'top-4',
    name: 'Crystal Aloe Vera',
    price: 5000,
    available: true,
  },
  {
    id: 'top-5',
    name: 'Lychee Popping Jelly',
    price: 4500,
    available: true,
  },
]

export const INITIAL_VOUCHERS = [
  {
    id: 'vch-3',
    code: 'CHILL10',
    type: 'percent',
    value: 10,
    maxDiscount: 0,
    minOrder: 30000,
    description: 'Diskon 10% min. belanja Rp30.000',
    active: true,
  },
  {
    id: 'vch-4',
    code: 'HEMAT5K',
    type: 'fixed',
    value: 5000,
    maxDiscount: 0,
    minOrder: 0,
    description: 'Potongan langsung Rp5.000 tanpa minimal belanja',
    active: true,
  },
]

export const INITIAL_RECENT_RECEIPTS = ['#CT-8421']

export const STAMP_TARGET = 10

export const INITIAL_ORDERS = [
  {
    id: 'ord-seed-1',
    receiptNumber: '#CT-8421',
    customerName: 'Nadia Putri',
    customerPhone: '081234567890',
    orderType: 'Pickup',
    deliveryAddress: '',
    status: 'Sedang Diracik',
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    items: [
      {
        cartItemId: 'seed-item-1',
        menuId: 'menu-4',
        name: 'Uji Ceremonial Matcha Latte',
        basePrice: 29000,
        sugarLevel: 'Less Sugar (50%)',
        iceLevel: 'Normal Ice',
        toppings: [{ id: 'top-2', name: 'Macchiato Cheese Foam', price: 6000 }],
        note: 'Foam agak tebal ya',
        quantity: 1,
        unitTotal: 35000,
      },
      {
        cartItemId: 'seed-item-2',
        menuId: 'menu-9',
        name: 'Yuzu Honey Citron Breeze',
        basePrice: 26000,
        sugarLevel: 'Normal Sugar (100%)',
        iceLevel: 'Normal Ice',
        toppings: [{ id: 'top-4', name: 'Crystal Aloe Vera', price: 5000 }],
        note: '',
        quantity: 1,
        unitTotal: 31000,
      },
    ],
    subtotal: 66000,
    discount: 0,
    voucherCode: '',
    deliveryFee: 0,
    total: 66000,
  },
]

export const INITIAL_STAMPS = {
  '081234567890': {
    phone: '081234567890',
    name: 'Nadia Putri',
    stamps: 4,
    history: [
      {
        id: 'h-seed-1',
        type: 'earn',
        amount: 4,
        receiptNumber: '#CT-8201',
        note: 'Pesanan sebelumnya',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      },
    ],
    updatedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
}
