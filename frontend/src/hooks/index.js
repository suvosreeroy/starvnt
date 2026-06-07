/**
 * Custom React Hooks
 */

import { useState, useEffect, useCallback } from 'react'
import { inquiryAPI, analyticsAPI, notificationAPI, vendorAPI } from '../services/api'
import toast from 'react-hot-toast'

// ── useInquiries ──────────────────────────────────────────────────────
export function useInquiries(params = {}) {
  const [data, setData] = useState({ inquiries: [], pagination: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true)
    try {
      const res = await inquiryAPI.getAll({ ...params, ...overrides })
      setData(res.data.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)])

  useEffect(() => { fetch() }, [fetch])

  const updateStatus = async (id, status, note) => {
    try {
      await inquiryAPI.updateStatus(id, { status, note })
      toast.success(`Inquiry marked as ${status}`)
      fetch()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update status')
    }
  }

  return { ...data, loading, error, refetch: fetch, updateStatus }
}

// ── useAnalytics ──────────────────────────────────────────────────────
export function useAnalytics() {
  const [stats, setStats] = useState(null)
  const [monthly, setMonthly] = useState([])
  const [statusBreakdown, setStatusBreakdown] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const year = new Date().getFullYear()
    Promise.all([
      analyticsAPI.getStats(),
      analyticsAPI.getMonthly(year),
      analyticsAPI.getStatusBreakdown(),
    ])
      .then(([s, m, b]) => {
        setStats(s.data.data)
        setMonthly(m.data.data)
        setStatusBreakdown(b.data.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return { stats, monthly, statusBreakdown, loading }
}

// ── useNotifications ──────────────────────────────────────────────────
export function useNotifications() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    try {
      const res = await notificationAPI.getAll()
      setNotifications(res.data.data.notifications)
      setUnreadCount(res.data.data.unreadCount)
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetch()
    const interval = setInterval(fetch, 30000) // Poll every 30s
    return () => clearInterval(interval)
  }, [fetch])

  const markRead = async (id) => {
    await notificationAPI.markRead(id)
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n))
    setUnreadCount((c) => Math.max(0, c - 1))
  }

  const markAllRead = async () => {
    await notificationAPI.markAllRead()
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadCount(0)
  }

  return { notifications, unreadCount, loading, refetch: fetch, markRead, markAllRead }
}

// ── useVendorProfile ──────────────────────────────────────────────────
export function useVendorProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    vendorAPI.getMyProfile()
      .then((res) => setProfile(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const updateProfile = async (data) => {
    const res = await vendorAPI.updateProfile(data)
    setProfile(res.data.data)
    toast.success('Profile updated successfully!')
    return res.data.data
  }

  const toggleAvailability = async () => {
    const res = await vendorAPI.toggleAvailability()
    setProfile((p) => ({ ...p, isAvailable: res.data.data.isAvailable }))
    toast.success(res.data.data.isAvailable ? 'You are now available' : 'You are now unavailable')
  }

  return { profile, loading, updateProfile, toggleAvailability, setProfile }
}

// ── useDebounce ───────────────────────────────────────────────────────
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debouncedValue
}

// ── useLocalStorage ───────────────────────────────────────────────────
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initialValue } catch { return initialValue }
  })
  const setValue = (value) => {
    setStoredValue(value)
    localStorage.setItem(key, JSON.stringify(value))
  }
  return [storedValue, setValue]
}
