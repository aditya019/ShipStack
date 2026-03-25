import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

export default function AuthShell({
  title,
  subtitle,
  sideTitle,
  sideText,
  children,
  footer,
}) {
  const MAX_SHIP_X = 104
  const STEP = 14
  const RETURN_STEP = 2

  const [shipX, setShipX] = useState(0)
  const [isReturning, setIsReturning] = useState(false)

  const returnIntervalRef = useRef(null)
  const returnTimeoutRef = useRef(null)

  const clearReturnMotion = () => {
    if (returnIntervalRef.current) {
      clearInterval(returnIntervalRef.current)
      returnIntervalRef.current = null
    }
    if (returnTimeoutRef.current) {
      clearTimeout(returnTimeoutRef.current)
      returnTimeoutRef.current = null
    }
  }

  const startReturn = () => {
    clearReturnMotion()
    setIsReturning(true)

    returnIntervalRef.current = setInterval(() => {
      setShipX((prev) => {
        if (prev <= 0) {
          clearReturnMotion()
          setIsReturning(false)
          return 0
        }

        const next = Math.max(prev - RETURN_STEP, 0)

        if (next === 0) {
          clearReturnMotion()
          setIsReturning(false)
        }

        return next
      })
    }, 32)
  }

  const handleShipClick = () => {
    clearReturnMotion()
    setIsReturning(false)

    setShipX((prev) => {
      const next = Math.min(prev + STEP, MAX_SHIP_X)

      if (next >= MAX_SHIP_X) {
        returnTimeoutRef.current = setTimeout(() => {
          startReturn()
        }, 260)
      }

      return next
    })
  }

  useEffect(() => {
    return () => clearReturnMotion()
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="absolute inset-0">
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-sky-100/80 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-cyan-100/70 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl" />
      </div>

      <div className="absolute inset-0 opacity-[0.06]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(15,23,42,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.14) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[32px] bg-white/85 shadow-[0_20px_80px_rgba(15,23,42,0.10)] ring-1 ring-slate-200 backdrop-blur xl:grid-cols-[1.02fr_0.98fr]">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="relative hidden min-h-[700px] overflow-hidden bg-gradient-to-br from-sky-600 via-sky-500 to-cyan-500 p-10 text-white xl:flex xl:flex-col xl:justify-between"
          >
            <div className="absolute inset-0 opacity-[0.14]">
              <div
                className="h-full w-full"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 20%, white 1.2px, transparent 1.2px)',
                  backgroundSize: '28px 28px',
                }}
              />
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-3 rounded-full bg-white/14 px-4 py-2 text-sm font-medium backdrop-blur">
                <span className="text-base">⚓</span>
                <span>ShipStack Access Portal</span>
              </div>

              <h1 className="mt-8 max-w-md text-5xl font-bold leading-[1.08] tracking-tight">
                {sideTitle}
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-8 text-sky-50/92">
                {sideText}
              </p>
            </div>

            <div className="relative z-10 mt-8">
              <div className="relative h-[350px] overflow-hidden rounded-[22px] border border-white/18 bg-white/10 shadow-inner backdrop-blur">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-transparent" />
                <div className="absolute inset-x-0 top-[43%] h-px bg-white/16" />

                {/* Enhanced headline chip */}
                <div className="absolute left-1/2 top-7 z-20 -translate-x-1/2 w-full px-6">
                  <div className="mx-auto max-w-fit rounded-[24px] border border-white/30 bg-white/15 px-8 py-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] backdrop-blur-xl ring-1 ring-white/20">
                    <p className="text-center text-xs uppercase tracking-[0.32em] text-sky-100 font-bold mb-1">
                      Control Deck
                    </p>
                    <p className="text-center text-[30px] font-bold tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
                      Deploy • Scale • Monitor
                    </p>
                  </div>
                </div>

                {/* clouds */}
                <motion.div
                  className="absolute left-10 top-16"
                  animate={{
                    x: [0, 15, 0],
                    y: [0, -4, 0],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <svg width="118" height="50" viewBox="0 0 118 50" fill="none">
                    <path
                      d="M29 39H87C98 39 107 30.8 107 20.8C107 11.8 100 4.4 90.8 3C87.6 2.5 84.4 2.8 81.5 3.6C77.3 2.4 72.8 2.7 69 4.5C65 2.5 60.3 1.8 55.7 2.7C48.8 4 43.2 8.7 40.8 14.8C40.2 14.7 39.6 14.6 39 14.6C31.5 14.6 25.4 20.3 25.4 27.3C25.4 33.4 27.6 39 29 39Z"
                      fill="rgba(255,255,255,0.8)"
                    />
                  </svg>
                </motion.div>

                <motion.div
                  className="absolute right-14 top-16"
                  animate={{
                    x: [0, -15, 0],
                    y: [0, 4, 0],
                  }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <svg width="92" height="38" viewBox="0 0 92 38" fill="none">
                    <path
                      d="M22 30H66C74.3 30 81 23.9 81 16.2C81 9.2 75.4 3.4 67.9 2.3C65.2 1.9 62.5 2.1 60 2.9C56.5 1.8 52.7 2 49.5 3.5C46.1 1.9 42.1 1.3 38.2 2.1C32.4 3.2 27.7 7.2 25.7 12.5C25.2 12.4 24.7 12.4 24.2 12.4C17.9 12.4 12.8 17.1 12.8 23C12.8 27.6 16.7 30 22 30Z"
                      fill="rgba(255,255,255,0.7)"
                    />
                  </svg>
                </motion.div>

                {/* water */}
                <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-b from-cyan-300/10 via-cyan-200/14 to-sky-100/18" />

                <motion.div
                  animate={{ x: [0, -30, 0] }}
                  transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                  className="absolute bottom-[64px] left-[-10%] w-[120%]"
                >
                  <svg viewBox="0 0 1200 120" className="h-16 w-full opacity-70">
                    <path
                      d="M0,64 C120,20 240,108 360,82 C480,56 600,18 720,46 C840,74 960,108 1080,82 C1140,70 1170,58 1200,52 L1200,120 L0,120 Z"
                      fill="rgba(255,255,255,0.2)"
                    />
                  </svg>
                </motion.div>

                {/* ship modeled after uploaded image */}
                <motion.div
                  animate={{ x: shipX }}
                  transition={{
                    type: 'tween',
                    duration: isReturning ? 0.03 : 0.22,
                    ease: isReturning ? 'linear' : 'easeOut',
                  }}
                  className="absolute left-16 bottom-[86px] z-20 cursor-pointer"
                  onClick={handleShipClick}
                >
                   <svg width="140" height="70" viewBox="0 0 140 70" fill="none">
                    {/* Shadow */}
                    <ellipse cx="65" cy="64" rx="50" ry="4" fill="rgba(0,0,0,0.1)" />
                    
                    {/* Hull - Dark Gray/Blue */}
                    <path d="M10 40 L120 40 C125 40 130 42 130 46 L115 58 C112 62 108 62 105 62 L25 62 C20 62 15 58 12 55 L5 48 C3 44 6 40 10 40 Z" fill="#4a4e69" stroke="#1a1c2c" strokeWidth="2.5" />
                    
                    {/* Bridge/Cabin - Yellow */}
                    <rect x="20" y="20" width="30" height="22" fill="#f2cc8f" stroke="#1a1c2c" strokeWidth="2.5" />
                    <rect x="25" y="25" width="6" height="6" fill="#8ecae6" stroke="#1a1c2c" strokeWidth="1.5" />
                    <rect x="38" y="25" width="6" height="6" fill="#8ecae6" stroke="#1a1c2c" strokeWidth="1.5" />
                    
                    {/* Containers - Orange and Teal */}
                    <rect x="58" y="30" width="32" height="12" fill="#e07a5f" stroke="#1a1c2c" strokeWidth="2.5" />
                    <rect x="92" y="30" width="28" height="12" fill="#81b29a" stroke="#1a1c2c" strokeWidth="2.5" />
                    <rect x="75" y="18" width="35" height="14" fill="#e07a5f" stroke="#1a1c2c" strokeWidth="2.5" />
                    
                    {/* Porholes/Detail */}
                    <circle cx="28" cy="52" r="2.5" fill="#f2cc8f" stroke="#1a1c2c" strokeWidth="1.5" />
                    <circle cx="105" cy="52" r="2.5" fill="#f2cc8f" stroke="#1a1c2c" strokeWidth="1.5" />
                  </svg>
                </motion.div>

                <div className="absolute inset-x-0 bottom-0 border-t border-white/14 bg-white/5 px-8 py-5">
                  <p className="text-base text-sky-50/95">
                    Smooth developer workflows with a clean platform experience.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="flex min-h-[700px] items-center justify-center p-6 sm:p-10"
          >
            <div className="w-full max-w-md">
              <div className="mb-8 text-center xl:text-left">
                <div className="inline-flex items-center gap-3 rounded-full bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 ring-1 ring-sky-100">
                  <span className="text-base">🚢</span>
                  <span>ShipStack</span>
                </div>

                <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
                  {title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {subtitle}
                </p>
              </div>

              {children}

              {footer && <div className="mt-8">{footer}</div>}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}