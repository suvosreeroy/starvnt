import { useAnalytics } from '../hooks'
import { SkeletonCard } from '../components/shared/index.jsx'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts'
import { motion } from 'framer-motion'
import { TrendingUp, DollarSign, Award, Target } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-lg text-xs">
      <p className="font-semibold mb-2 text-gray-700 dark:text-gray-300">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.name.includes('revenue') ? `$${Number(p.value).toLocaleString()}` : p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const { stats, monthly, statusBreakdown, loading } = useAnalytics()

  const totalRevenue = stats?.totalRevenue || 0
  const avgPerBooking = stats?.completedCount ? (totalRevenue / stats.completedCount).toFixed(0) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-gray-500 mt-0.5">Deep dive into your booking performance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />) : [
          { label: 'Conversion Rate', val: `${stats?.conversionRate || 0}%`, icon: Target, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-900/20', desc: 'Inquiries → completed' },
          { label: 'Monthly Growth', val: `${stats?.monthlyGrowth > 0 ? '+' : ''}${stats?.monthlyGrowth || 0}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', desc: 'vs last month' },
          { label: 'Avg. Booking Value', val: `$${Number(avgPerBooking).toLocaleString()}`, icon: DollarSign, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20', desc: 'per completed booking' },
          { label: 'Acceptance Rate', val: stats?.totalInquiries ? `${((stats.acceptedCount / stats.totalInquiries) * 100).toFixed(1)}%` : '0%', icon: Award, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', desc: 'of all inquiries' },
        ].map(({ label, val, icon: Icon, color, bg, desc }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card p-4">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-xl font-bold font-display text-gray-900 dark:text-white">{val}</p>
            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Revenue bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Monthly Revenue</h3>
          <p className="text-xs text-gray-400 mb-5">Revenue from completed bookings</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-800" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Inquiries vs completed line chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Inquiries vs Completed</h3>
          <p className="text-xs text-gray-400 mb-5">Track your conversion over time</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-800" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(v) => <span className="text-xs capitalize text-gray-500">{v}</span>} />
              <Line type="monotone" dataKey="inquiries" name="inquiries" stroke="#6366f1" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="completed" name="completed" stroke="#10b981" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Status breakdown table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">Status Breakdown</h3>
        </div>
        <div className="p-5 space-y-3">
          {statusBreakdown.map((item) => {
            const total = statusBreakdown.reduce((s, d) => s + d.count, 0)
            const pct = total > 0 ? ((item.count / total) * 100).toFixed(1) : 0
            const colors = { pending: 'bg-amber-500', accepted: 'bg-emerald-500', rejected: 'bg-rose-500', completed: 'bg-brand-500', cancelled: 'bg-gray-400' }
            return (
              <div key={item._id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium capitalize text-gray-700 dark:text-gray-300">{item._id}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{item.count}</span>
                    <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.2 }}
                    className={`h-full rounded-full ${colors[item._id] || 'bg-gray-400'}`}
                  />
                </div>
              </div>
            )
          })}
          {statusBreakdown.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No data available yet</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
