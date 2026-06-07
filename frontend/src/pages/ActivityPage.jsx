// ActivityPage.jsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, LogIn, LogOut, User, FileText, CheckSquare, XSquare } from 'lucide-react'
import { activityAPI } from '../services/api'
import { formatDistanceToNow } from 'date-fns'

const ACTION_ICONS = {
  'auth.login': { icon: LogIn, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  'auth.logout': { icon: LogOut, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800' },
  'auth.register': { icon: User, color: 'text-brand-500', bg: 'bg-brand-100 dark:bg-brand-900/30' },
  'profile.update': { icon: User, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30' },
  'inquiry.accept': { icon: CheckSquare, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  'inquiry.reject': { icon: XSquare, color: 'text-rose-500', bg: 'bg-rose-100 dark:bg-rose-900/30' },
  'inquiry.completed': { icon: CheckSquare, color: 'text-brand-500', bg: 'bg-brand-100 dark:bg-brand-900/30' },
}

export default function ActivityPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    activityAPI.getLogs()
      .then((res) => setLogs(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Activity Log</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track all actions on your account</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-9 h-9 skeleton rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 skeleton rounded w-2/5" />
                  <div className="h-3 skeleton rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center">
            <Activity className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-400">No activity recorded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
            {logs.map((log, i) => {
              const cfg = ACTION_ICONS[log.action] || { icon: Activity, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800' }
              const Icon = cfg.icon
              return (
                <motion.div
                  key={log._id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-4 px-5 py-3.5"
                >
                  <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4.5 h-4.5 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{log.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{log.action}</p>
                  </div>
                  <p className="text-xs text-gray-400 flex-shrink-0">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </p>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>
    </div>
  )
}
