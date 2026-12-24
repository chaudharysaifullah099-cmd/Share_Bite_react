import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { NotificationsContext } from './NotificationsContext'
import { AuthContext } from './AuthContext'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notificationsApi'

function NotificationsProvider({ children }) {
  const { token, user } = useContext(AuthContext)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!token || !user) return
    try {
      const data = await getNotifications(token)
      setNotifications(Array.isArray(data?.notifications) ? data.notifications : [])
      setUnreadCount(Number(data?.unreadCount || 0))
      setError('')
    } catch (err) {
      setError(err.message || 'Could not load notifications')
    } finally {
      setLoading(false)
    }
  }, [token, user])

  useEffect(() => {
    if (!token || !user) {
      setNotifications([])
      setUnreadCount(0)
      setLoading(false)
      setError('')
      return undefined
    }

    let active = true
    setLoading(true)

    const load = async () => {
      if (!active || document.hidden) return
      await refresh()
    }

    load()

    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        refresh()
      }
    }, 30000)

    const onVisible = () => {
      if (!document.hidden) refresh()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active = false
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [token, user, refresh])

  const markRead = useCallback(async (id) => {
    if (!token) return
    try {
      await markNotificationRead(id, token)
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
      // Keep UI stable; next refresh will sync.
    }
  }, [token])

  const markAllRead = useCallback(async () => {
    if (!token) return
    try {
      await markAllNotificationsRead(token)
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch {
      // Keep UI stable; next refresh will sync.
    }
  }, [token])

  const value = useMemo(
    () => ({ notifications, unreadCount, loading, error, refresh, markRead, markAllRead }),
    [notifications, unreadCount, loading, error, refresh, markRead, markAllRead]
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export default NotificationsProvider
