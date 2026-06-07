// CalendarPage.jsx
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useInquiries } from '../hooks'
import { Badge } from '../components/shared/index.jsx'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from 'date-fns'

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const { inquiries } = useInquiries({ limit: 100 })

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startDow = monthStart.getDay() // 0=Sun

  const getInquiriesForDay = (day) =>
    inquiries.filter((i) => isSameDay(new Date(i.eventDate), day))

  const statusDot = { pending: 'bg-amber-400', accepted: 'bg-emerald-400', rejected: 'bg-rose-400', completed: 'bg-brand-400' }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Calendar</h1>
          <p className="text-sm text-gray-500 mt-0.5">View your event bookings by date</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentDate((d) => subMonths(d, 1))} className="btn-secondary p-2">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-gray-900 dark:text-white w-36 text-center">
            {format(currentDate, 'MMMM yyyy')}
          </span>
          <button onClick={() => setCurrentDate((d) => addMonths(d, 1))} className="btn-secondary p-2">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-800">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {/* Empty cells before month start */}
          {Array.from({ length: startDow }).map((_, i) => (
            <div key={`e-${i}`} className="min-h-[80px] border-b border-r border-gray-50 dark:border-gray-800/50 p-1 bg-gray-50/50 dark:bg-gray-900/30" />
          ))}

          {days.map((day) => {
            const dayInquiries = getInquiriesForDay(day)
            const isToday = isSameDay(day, new Date())
            return (
              <div key={day.toISOString()}
                className="min-h-[80px] border-b border-r border-gray-50 dark:border-gray-800/50 p-2 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
                <span className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1
                  ${isToday ? 'bg-brand-600 text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                  {format(day, 'd')}
                </span>
                <div className="space-y-0.5">
                  {dayInquiries.slice(0, 2).map((inq) => (
                    <div key={inq._id} className="flex items-center gap-1 group">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusDot[inq.status] || 'bg-gray-400'}`} />
                      <span className="text-[10px] text-gray-600 dark:text-gray-400 truncate leading-tight">{inq.clientName}</span>
                    </div>
                  ))}
                  {dayInquiries.length > 2 && (
                    <span className="text-[10px] text-gray-400">+{dayInquiries.length - 2} more</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        {Object.entries(statusDot).map(([status, color]) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
            <span className="capitalize">{status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CalendarPage
