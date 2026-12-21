import { apiRequest } from './client'

export const getAdminUsers = (token, { role = '', status = '', search = '' } = {}) => {
  const params = new URLSearchParams()
  if (role) params.set('role', role)
  if (status) params.set('status', status)
  if (search) params.set('search', search)
  const query = params.toString()
  return apiRequest(`/admin/users${query ? `?${query}` : ''}`, { token })
}
export const updateAdminUser = (id, { role, status }, token) =>
  apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: { role, status }, token })
export const getAdminDonations = (token) => apiRequest('/admin/donations', { token })
export const getAdminRequests = (token, status = '') =>
  apiRequest(`/admin/requests${status ? `?status=${encodeURIComponent(status)}` : ''}`, { token })
export const getAdminStats = (token) => apiRequest('/admin/stats', { token })
