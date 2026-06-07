// ── LoadingScreen ─────────────────────────────────────────────────────
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--color-bg)] z-50">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-glow mx-auto mb-4"
        >
          <Star className="w-6 h-6 text-white fill-white" />
        </motion.div>
        <p className="text-sm text-gray-500 font-medium">Loading StarVnt...</p>
      </div>
    </div>
  )
}
