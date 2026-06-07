import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Sparkles, Calendar, User, Mail, Phone, MapPin, DollarSign, FileText, Trash2, Download } from 'lucide-react'
import { useInquiries, useDebounce } from '../hooks'
import { Badge, EmptyState, Modal } from '../components/shared/index.jsx'
import { format } from 'date-fns'
import { inquiryAPI } from '../services/api'
import toast from 'react-hot-toast'

const STATUSES = ['all', 'pending', 'accepted', 'rejected', 'completed', 'cancelled']

export default function InquiriesPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [notesEdit, setNotesEdit] = useState('')
  const debouncedSearch = useDebounce(search)

  const { inquiries, pagination, loading, refetch, updateStatus } = useInquiries({
    search: debouncedSearch, status, page, limit: 10
  })

  const openModal = (inq) => { setSelected(inq); setNotesEdit(inq.vendorNotes || '') }
  const closeModal = () => setSelected(null)

  const handleStatusChange = async (id, newStatus) => {
    await updateStatus(id, newStatus)
    if (selected?._id === id) setSelected((p) => ({ ...p, status: newStatus }))
  }

  const handleSaveNotes = async () => {
    try {
      await inquiryAPI.updateNotes(selected._id, notesEdit)
      toast.success('Notes saved')
      refetch()
    } catch { toast.error('Failed to save notes') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this inquiry?')) return
    try {
      await inquiryAPI.delete(id)
      toast.success('Inquiry deleted')
      closeModal()
      refetch()
    } catch { toast.error('Failed to delete') }
  }

  const exportCSV = () => {
    const headers = ['Client', 'Email', 'Event', 'Date', 'Budget', 'Status']
    const rows = inquiries.map((i) => [
      i.clientName, i.clientEmail, i.eventType,
      format(new Date(i.eventDate), 'yyyy-MM-dd'),
      i.budget?.amount, i.status
    ])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'inquiries.csv'; a.click()
    toast.success('CSV exported!')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Inquiries</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination.total || 0} total inquiries</p>
        </div>
        <button onClick={exportCSV} className="btn-secondary self-start">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input pl-10" placeholder="Search by client, email, event type..." />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1) }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${status === s ? 'bg-brand-600 text-white shadow-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <div className="w-10 h-10 skeleton rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 skeleton rounded w-1/4" />
                  <div className="h-3 skeleton rounded w-1/3" />
                </div>
                <div className="h-6 w-20 skeleton rounded-full" />
              </div>
            ))}
          </div>
        ) : inquiries.length === 0 ? (
          <EmptyState icon={Search} title="No inquiries found" description="Try adjusting your search or filter criteria" />
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
            <AnimatePresence>
              {inquiries.map((inq, i) => (
                <motion.div
                  key={inq._id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  onClick={() => openModal(inq)}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {inq.clientName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">{inq.clientName}</p>
                      <Badge status={inq.status} />
                      {inq.aiSummary && (
                        <span className="hidden sm:flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400">
                          <Sparkles className="w-3 h-3" /> AI
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {inq.eventType} · {format(new Date(inq.eventDate), 'MMM d, yyyy')} · {inq.guestCount} guests
                    </p>
                  </div>
                  <div className="hidden md:block text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {inq.budget?.amount ? `$${inq.budget.amount.toLocaleString()}` : '—'}
                    </p>
                    <p className="text-xs text-gray-400">{format(new Date(inq.createdAt), 'MMM d')}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-500">Page {page} of {pagination.pages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">← Prev</button>
              <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Inquiry detail modal */}
      <AnimatePresence>
        {selected && (
          <Modal open={!!selected} onClose={closeModal} title="Inquiry Details" size="lg">
            <div className="space-y-5">
              {/* AI Summary */}
              {selected.aiSummary && (
                <div className="flex items-start gap-3 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl p-4">
                  <Sparkles className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 mb-1">AI Summary</p>
                    <p className="text-sm text-violet-800 dark:text-violet-300">{selected.aiSummary}</p>
                  </div>
                </div>
              )}

              {/* Client info */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: User, label: 'Client', val: selected.clientName },
                  { icon: Mail, label: 'Email', val: selected.clientEmail },
                  { icon: Phone, label: 'Phone', val: selected.clientPhone || '—' },
                  { icon: Calendar, label: 'Event Date', val: format(new Date(selected.eventDate), 'MMMM d, yyyy') },
                  { icon: MapPin, label: 'Location', val: selected.eventLocation || '—' },
                  { icon: DollarSign, label: 'Budget', val: selected.budget?.amount ? `$${selected.budget.amount.toLocaleString()}` : '—' },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message */}
              <div>
                <p className="text-xs text-gray-500 mb-1.5 font-medium flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Message</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded-xl p-3 leading-relaxed">{selected.message}</p>
              </div>

              {/* Status actions */}
              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {['pending', 'accepted', 'rejected', 'completed'].map((s) => (
                    <button key={s} onClick={() => handleStatusChange(selected._id, s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all
                        ${selected.status === s ? `badge-${s} ring-2 ring-offset-1 ring-current` : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-xs text-gray-500 mb-1.5 font-medium">Vendor Notes (private)</p>
                <textarea value={notesEdit} onChange={(e) => setNotesEdit(e.target.value)}
                  className="input h-24 resize-none" placeholder="Add private notes about this inquiry..." />
                <button onClick={handleSaveNotes} className="btn-primary mt-2 text-xs py-2">Save Notes</button>
              </div>

              {/* Delete */}
              <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-800">
                <button onClick={() => handleDelete(selected._id)} className="btn-danger text-xs py-2">
                  <Trash2 className="w-3.5 h-3.5" /> Delete Inquiry
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}
