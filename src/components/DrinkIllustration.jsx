import { useState } from 'react'

const THEME_PALETTES = {
  'earl-grey': {
    bg: 'from-[#EDE5D8] via-[#E5DAC8] to-[#D8C7B0]',
    liquidTop: '#C9A882',
    liquidBottom: '#8F6B4A',
    foam: '#FAF5EE',
    accent: '#5A7D68',
    pearls: true,
    garnish: 'leaf',
  },
  'brown-sugar': {
    bg: 'from-[#EFE3D3] via-[#E3CEB4] to-[#D4B795]',
    liquidTop: '#C69C72',
    liquidBottom: '#5E3A1E',
    foam: '#F7EFE4',
    accent: '#4A321F',
    pearls: true,
    garnish: 'swirl',
  },
  'jasmine-milk': {
    bg: 'from-[#EDF2EC] via-[#E2ECE0] to-[#D4E2D2]',
    liquidTop: '#DFD2BC',
    liquidBottom: '#B8A284',
    foam: '#FCFBF7',
    accent: '#6B8E78',
    pearls: false,
    garnish: 'flower',
  },
  matcha: {
    bg: 'from-[#E5EFE6] via-[#D4E5D6] to-[#BED6C1]',
    liquidTop: '#7EA376',
    liquidBottom: '#4A6E46',
    foam: '#F5F2EA',
    accent: '#3F5E3B',
    pearls: false,
    garnish: 'leaf',
  },
  hojicha: {
    bg: 'from-[#EDE6DC] via-[#DFD3C3] to-[#CEBEA8]',
    liquidTop: '#A88667',
    liquidBottom: '#6E5038',
    foam: '#F8F4EC',
    accent: '#5D4632',
    pearls: false,
    garnish: 'leaf',
  },
  'strawberry-matcha': {
    bg: 'from-[#F3E7E6] via-[#E9EDE6] to-[#D4E4D6]',
    liquidTop: '#6B9466',
    liquidBottom: '#D6747E',
    foam: '#FAF6F0',
    accent: '#C45B67',
    pearls: false,
    garnish: 'berry',
  },
  oolong: {
    bg: 'from-[#F4EFE2] via-[#ECE2CA] to-[#DFD0AE]',
    liquidTop: '#D9A95B',
    liquidBottom: '#9E6E2B',
    foam: '#FFFDF7',
    accent: '#6B8E78',
    pearls: false,
    garnish: 'flower',
  },
  'emerald-tea': {
    bg: 'from-[#E8F1EA] via-[#DAE8DD] to-[#C8DDD0]',
    liquidTop: '#9EC29E',
    liquidBottom: '#5D8A66',
    foam: '#F7FAF7',
    accent: '#496E52',
    pearls: false,
    garnish: 'leaf',
  },
  yuzu: {
    bg: 'from-[#F7F2DF] via-[#F2E7C4] to-[#E8D7A4]',
    liquidTop: '#EAB949',
    liquidBottom: '#C98A24',
    foam: '#FFFDF7',
    accent: '#6B8E78',
    pearls: false,
    garnish: 'citrus',
  },
  'lychee-rose': {
    bg: 'from-[#F6EAEB] via-[#EED8DC] to-[#E4C5CB]',
    liquidTop: '#DF8B99',
    liquidBottom: '#A85263',
    foam: '#FDF7F8',
    accent: '#6B8E78',
    pearls: true,
    garnish: 'flower',
  },
}

export default function DrinkIllustration({
  theme = 'matcha',
  imageUrl = '',
  name = '',
  className = 'h-48',
}) {
  const [imgError, setImgError] = useState(false)
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.matcha
  const gradientId = `grad-${theme}-${name.replace(/\s+/g, '-').toLowerCase()}`

  if (imageUrl && !imgError) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#EFE9DF] ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    )
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${palette.bg} flex items-center justify-center ${className}`}
    >
      {/* Decorative soft organic circles */}
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/30 blur-md pointer-events-none" />
      <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-white/25 blur-sm pointer-events-none" />

      {/* Artisan Cup SVG */}
      <svg
        viewBox="0 0 160 160"
        className="w-32 h-32 drop-shadow-sm transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-0.5"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.liquidTop} />
            <stop offset="100%" stopColor={palette.liquidBottom} />
          </linearGradient>
        </defs>

        {/* Shadow under cup */}
        <ellipse cx="80" cy="144" rx="34" ry="6" fill="#242926" fillOpacity="0.10" />

        {/* Straw */}
        <path
          d="M88 18 L99 14 L84 128 L75 128 Z"
          fill="#242926"
          fillOpacity="0.82"
        />

        {/* Dome / Flat Lid */}
        <rect x="44" y="38" width="72" height="8" rx="4" fill="#FFFDF9" stroke="#242926" strokeOpacity="0.14" strokeWidth="1.2" />

        {/* Cup Body Outer */}
        <path
          d="M49 46 L111 46 L103 134 C102.5 138 99 141 95 141 L65 141 C61 141 57.5 138 57 134 Z"
          fill="#FFFDF9"
          fillOpacity="0.72"
          stroke="#242926"
          strokeOpacity="0.16"
          strokeWidth="1.4"
        />

        {/* Liquid Fill */}
        <path
          d="M51.5 58 L108.5 58 L101.5 133 C101 136 98.5 138.5 95 138.5 L65 138.5 C61.5 138.5 59 136 58.5 133 Z"
          fill={`url(#${gradientId})`}
        />

        {/* Cream / Cheese Foam Layer */}
        <path
          d="M50.5 49 L109.5 49 L108.5 61 C98 64 89 58 80 61 C71 64 60 58 51.5 61 Z"
          fill={palette.foam}
        />

        {/* Ice Cubes */}
        <rect x="60" y="67" width="13" height="11" rx="3" transform="rotate(-8 60 67)" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="83" y="70" width="14" height="11" rx="3" transform="rotate(11 83 70)" fill="#FFFFFF" fillOpacity="0.4" />

        {/* Optional Boba Pearls */}
        {palette.pearls && (
          <g fill="#2D1E17" fillOpacity="0.85">
            <circle cx="65" cy="131" r="4.2" />
            <circle cx="75" cy="133" r="4.2" />
            <circle cx="86" cy="132" r="4.2" />
            <circle cx="95" cy="130" r="3.8" />
            <circle cx="70" cy="123" r="4" />
            <circle cx="82" cy="124" r="4" />
          </g>
        )}

        {/* Citrus Slice Garnish */}
        {palette.garnish === 'citrus' && (
          <g transform="translate(88, 92)">
            <circle cx="0" cy="0" r="11" fill="#FFF7D6" stroke="#E09F24" strokeWidth="2" />
            <circle cx="0" cy="0" r="7.5" fill="#F6C945" />
          </g>
        )}

        {/* ChillTea Minimal Seal */}
        <circle cx="80" cy="96" r="12" fill="#FAF7F2" fillOpacity="0.92" />
        <path
          d="M75 99 C75 92 82 90 85 91 C84 96 81 100 75 99 Z"
          fill={palette.accent}
        />
      </svg>
    </div>
  )
}
