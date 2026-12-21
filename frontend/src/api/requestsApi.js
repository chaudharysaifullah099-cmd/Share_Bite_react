import { apiRequest } from './client'

export const createRequest = (donation, note, token) =>
  apiRequest('/requests', { method: 'POST', body: { donation, note }, token })
export const getMyRequests = (token) => apiRequest('/requests/mine', { token })
export const getIncomingRequests = (token) => apiRequest('/requests/incoming', { token })
export const getAssignments = (token) => apiRequest('/requests/assignments', { token })
export const getMyPickups = (token) => apiRequest('/requests/pickups', { token })
export const updateRequestStatus = (id, status, token) =>
  apiRequest(`/requests/${id}`, { method: 'PATCH', body: { status }, token })
export const acceptRequest = (id, token) => apiRequest(`/requests/${id}/accept`, { method: 'PATCH', token })
export const collectRequest = (id, token) => apiRequest(`/requests/${id}/collect`, { method: 'PATCH', token })
export const deliverRequest = (id, token) => apiRequest(`/requests/${id}/deliver`, { method: 'PATCH', token })
