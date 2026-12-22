// One small helper for every call to the backend.
// Usage: await apiRequest('/donations')
//        await apiRequest('/donations', { method: 'POST', body: {...}, token })
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '')

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {}

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    // The backend always sends { message: '...' } for errors.
    const message = (data && data.message) || 'Something went wrong'
    if (response.status === 401 && token) {
      window.dispatchEvent(new CustomEvent('sharebite:unauthorized'))
    }
    throw new Error(message)
  }

  return data
}