import { useState } from 'react'
import { Lock, X, ShieldCheck, Delete } from 'lucide-react'
import { ADMIN_DEFAULT_PIN } from '../data/seedData'

export default function PinModal({ isOpen, onClose, onSuccess }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const verifyPin = (candidate) => {
    if (candidate === ADMIN_DEFAULT_PIN) {
      setPin('')
      setError('')
      onSuccess()
    } else {
      setError('PIN Kasir tidak sesuai. Gunakan PIN default: 1234')
      setPin('')
    }
  }

  const handleDigit = (digit) => {
    setError('')
    if (pin.length >= 4) return
    const next = pin + digit
    setPin(next)
    if (next.length === 4) {
      setTimeout(() => verifyPin(next), 120)
    }
  }

  const handleBackspace = () => {
    setError('')
    setPin((prev) => prev.slice(0, -1))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    verifyPin(pin)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242926]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
    >
      <div className="relative w-full max-w-sm rounded-3xl bg-[#FAF7F2] border border-[#E3DBC9] p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setPin('')
            setError('')
            onClose()
          }}
          aria-label="Tutup modal PIN"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F2ECE1] hover:bg-[#E5DEC9] text-[#242926] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#242926] text-[#A8C9B3] flex items-center justify-center mx-auto mb-3">
            <Lock className="w-5 h-5" />
          </div>
          <h2 id="admin-pin-title" className="font-display text-2xl font-semibold text-[#242926]">
            Akses Admin Kasir
          </h2>
          <p className="text-xs text-[#6B746E] mt-1">
            Masukkan 4 digit PIN otorisasi kasir (Default: <strong>1234</strong>)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* PIN Dots / Input */}
          <div className="flex justify-center">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pin}
              onChange={(e) => {
                const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 4)
                setError('')
                setPin(clean)
                if (clean.length === 4) {
                  setTimeout(() => verifyPin(clean), 120)
                }
              }}
              placeholder="••••"
              aria-label="PIN 4 Digit"
              className="w-44 text-center tracking-[0.6em] text-2xl font-bold py-2.5 px-4 rounded-2xl bg-[#FFFDF9] border border-[#DCD4C4] focus:outline-none focus:border-[#5A7D68]"
            />
          </div>

          {/* Quick Numpad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="py-3 rounded-xl bg-[#FFFDF9] hover:bg-[#EDF3EF] border border-[#E3DBC9] text-base font-bold text-[#242926] transition-colors cursor-pointer"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('')
                setError('')
              }}
              className="py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E6DFD1] text-xs font-semibold text-[#5A625D] cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="py-3 rounded-xl bg-[#FFFDF9] hover:bg-[#EDF3EF] border border-[#E3DBC9] text-base font-bold text-[#242926] transition-colors cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Hapus digit"
              className="py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E6DFD1] flex items-center justify-center text-[#242926] cursor-pointer"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <p className="text-xs text-center font-medium text-[#B4433A] bg-[#FDF2F1] border border-[#EBC5C1] py-2 px-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#242926] hover:bg-[#5A7D68] text-[#FAF7F2] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Masuk Dashboard Kasir</span>
          </button>
        </form>
      </div>
    </div>
  )
}
