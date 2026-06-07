import { useAuth } from '../context/AuthContext'
import { useAnalytics, useInquiries } from '../hooks'
import { StatCard, SkeletonCard, Badge } from '../components/shared/index.jsx'
import {
  MessageSquare, CheckCircle, DollarSign, TrendingUp,
  Clock, Calendar, Sparkles
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { motion } from 'framer-motion'
import { formatDistanceToNow, format } from 'date-fns'

const PIE_COLORS = { pending: '#f59e0b', accepted: '#10b981', rejected: '#f43f5e', completed: '#6366f1', cancelled: '#9ca3af' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-lg text-xs">
      <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="capitalize">
          {p.name}: <strong>{p.name === 'revenue' ? `$${p.value.toLocaleString()}` : p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { stats, monthly, statusBreakdown, loading } = useAnalytics()
  const { inquiries, loading: iLoading } = useInquiries({ limit: 5, sortBy: 'createdAt', order: 'desc' })

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const pieData = statusBreakdown.map((d) => ({ name: d._id, value: d.count, fill: PIE_COLORS[d._id] || '#9ca3af' }))

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here's what's happening with your bookings</p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-xl">
          <Calendar className="w-4 h-4" />
          {format(new Date(), 'MMMM d, yyyy')}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard index={0} title="Total Inquiries" value={stats?.totalInquiries ?? 0}
              icon={MessageSquare} iconBg="bg-brand-100 dark:bg-brand-900/30" iconColor="text-brand-600 dark:text-brand-400"
              trend={stats?.monthlyGrowth} trendLabel={`${stats?.monthlyInquiries} this month`} />
            <StatCard index={1} title="Completed Bookings" value={stats?.completedCount ?? 0}
              icon={CheckCircle} iconBg="bg-emerald-100 dark:bg-emerald-900/30" iconColor="text-emerald-600 dark:text-emerald-400"
              trend={null} trendLabel={`${stats?.acceptedCount} accepted`} />
            <StatCard index={2} title="Total Revenue" value={`$${(stats?.totalRevenue ?? 0).toLocaleString()}`}
              icon={DollarSign} iconBg="bg-violet-100 dark:bg-violet-900/30" iconColor="text-violet-600 dark:text-violet-400"
              trend={stats?.revenueGrowth} trendLabel="from completed bookings" />
            <StatCard index={3} title="Conversion Rate" value={`${stats?.conversionRate ?? 0}%`}
              icon={TrendingUp} iconBg="bg-amber-100 dark:bg-amber-900/30" iconColor="text-amber-600 dark:text-amber-400"
              trend={null} trendLabel={`${stats?.pendingCount} pending review`} />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Monthly chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="xl:col-span-2 card p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Monthly Overview</h3>
              <p className="text-xs text-gray-400 mt-0.5">Inquiries & revenue this year</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="inquGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="inquiries" stroke="#6366f1" strokeWidth={2} fill="url(#inquGrad)" name="inquiries" />
              <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} fill="url(#revGrad)" name="completed" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="card p-5"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Status Breakdown</h3>
          <p className="text-xs text-gray-400 mb-4">Distribution of all inquiries</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Legend formatter={(v) => <span className="text-xs capitalize text-gray-600 dark:text-gray-400">{v}</span>} />
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </motion.div>
      </div>

      {/* Recent inquiries */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="card overflow-hidden"
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Inquiries</h3>
            <p className="text-xs text-gray-400 mt-0.5">Latest booking requests</p>
          </div>
          <a href="/inquiries" className="text-sm text-brand-600 hover:text-brand-700 font-medium">View all →</a>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
          {iLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <div className="w-10 h-10 rounded-full skeleton flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 skeleton rounded w-1/3" />
                  <div className="h-3 skeleton rounded w-1/2" />
                </div>
              </div>
            ))
          ) : inquiries.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No inquiries yet</div>
          ) : inquiries.map((inq) => (
            <div key={inq._id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {inq.clientName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-sm text-gray-900 dark:text-white">{inq.clientName}</p>
                  <Badge status={inq.status} />
                  {inq.isPriority && <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-md font-medium">Priority</span>}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{inq.eventType} · {format(new Date(inq.eventDate), 'MMM d, yyyy')}</p>
              </div>
              {inq.aiSummary && (
                <div className="hidden md:flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 px-2 py-1 rounded-lg max-w-xs flex-shrink-0">
                  <Sparkles className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">AI summarized</span>
                </div>
              )}
              <p className="text-xs text-gray-400 flex-shrink-0 hidden sm:block">
                {formatDistanceToNow(new Date(inq.createdAt), { addSuffix: true })}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
