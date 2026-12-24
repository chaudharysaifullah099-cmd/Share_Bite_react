import { createContext } from 'react'

export const NotificationsContext = createContext({
  notifications: [],
  unreadCount: 0,
  loading: true,
  error: '',
  refresh: () => {},
  markRead: () => {},
  markAllRead: () => {},
})
