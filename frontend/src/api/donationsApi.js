import { apiRequest } from './client'

export const getDonations = (search = '', category = 'All') => {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (category && category !== 'All') params.set('category', category)
  const query = params.toString()
  return apiRequest(`/donations${query ? `?${query}` : ''}`)
}
export const getDonation = (id) => apiRequest(`/donations/${id}`)
export const getMyDonations = (token) => apiRequest('/donations/mine', { token })
export const createDonation = (body, token) => apiRequest('/donations', { method: 'POST', body, token })
export const updateDonation = (id, body, token) => apiRequest(`/donations/${id}`, { method: 'PUT', body, token })
export const deleteDonation = (id, token) => apiRequest(`/donations/${id}`, { method: 'DELETE', token })
