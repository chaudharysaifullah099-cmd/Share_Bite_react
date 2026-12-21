import { useState, useContext } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { AuthContext } from '../context/AuthContext'
import { roles } from '../Data/data'

const titleMap = {
  overview: 'Overview',
  'add-donation': 'Add Donation',
  'my-listings': 'My Listings',
  'incoming-requests': 'Incoming Requests',
  'pickup-schedule': 'Pickup Schedule',
  'donation-history': 'Donation History',
  'impact-analytics': 'Impact Analytics',
  'nearby-donations': 'Nearby Donations',
  'my-requests': 'My Requests',
  'saved-listings': 'Saved Listings',
  'available-assignments': 'Available Assignments',
  'my-pickups': 'My Pickups',
  'collection-verification': 'Collection Verification',
  'delivery-history': 'Delivery History',
  profile: 'Profile',
  'user-management': 'User Management',
  'donor-verification': 'Donor Verification',
  'receiver-verification': 'Receiver Verification',
  'food-listings': 'Food Listings',
  'donation-requests': 'Donation Requests',
  'volunteer-management': 'Volunteer Management',
}

function DashboardLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const config = roles[role]

  const segments = location.pathname.split('/').filter(Boolean)
  const last = segments[segments.length - 1] || 'overview'
  const title = titleMap[last] || 'Dashboard'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSwitchRole = () => {
    logout()
    navigate('/login')
  }

  const name = user?.name || config?.person || 'User'
  const initial = (name.trim()[0] || 'U').toUpperCase()
  const activeRole = user?.role || role
  const activeStatus = user?.status || 'pending'

  return (
    <div className="dashboard-shell">
      <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)} />
      <Sidebar role={role} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="dashboard-main">
        <Topbar
          title={title}
          roleLabel={config?.label || 'Dashboard'}
          userName={name}
          initial={initial}
          role={activeRole}
          status={activeStatus}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          onSwitchRole={handleSwitchRole}
        />
        <main className="dashboard-content">
          {activeStatus === 'pending' ? (
            <div className="inline-alert-success mb-4" role="status">
              Your {activeRole} account is waiting for admin verification.
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
