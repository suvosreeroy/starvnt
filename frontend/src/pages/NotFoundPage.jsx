import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Star } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center mx-auto mb-6 shadow-glow">
          <Star className="w-10 h-10 text-white fill-white" />
        </div>
        <h1 className="text-7xl font-display font-bold gradient-text mb-4">404</h1>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Page not found</h2>
        <p className="text-gray-500 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" className="btn-primary inline-flex">
          <Home className="w-4 h-4" /> Go to Dashboard
        </Link>
      </motion.div>
    </div>
  )
}
