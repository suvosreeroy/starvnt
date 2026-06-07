/**
 * Utility helpers
 */

/**
 * Format number as currency
 */
export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0)

/**
 * Combine class names (simple version without clsx dep)
 */
export const cn = (...classes) => classes.filter(Boolean).join(' ')

/**
 * Map inquiry status → Tailwind color tokens
 */
export const statusConfig = {
  pending:   { label: 'Pending',   dot: 'bg-amber-400',   badge: 'badge-pending' },
  accepted:  { label: 'Accepted',  dot: 'bg-emerald-400', badge: 'badge-accepted' },
  rejected:  { label: 'Rejected',  dot: 'bg-rose-400',    badge: 'badge-rejected' },
  completed: { label: 'Completed', dot: 'bg-brand-400',   badge: 'badge-completed' },
  cancelled: { label: 'Cancelled', dot: 'bg-gray-400',    badge: 'badge-cancelled' },
}

/**
 * Truncate string
 */
export const truncate = (str, len = 80) =>
  str && str.length > len ? str.slice(0, len) + '…' : str

/**
 * Generate initials from name
 */
export const initials = (name = '') =>
  name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()

/**
 * Debounce function
 */
export const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
