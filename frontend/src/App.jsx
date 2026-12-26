import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/DashboardLayout'

import Home from './Pages/Home'
import List from './Pages/List'
import Saved from './Pages/Saved'
import About from './Pages/About'
import Details from './Pages/Details'
import NotFound from './Pages/NotFound'
import HowItWorks from './Pages/HowItWorks'
import Contact from './Pages/Contact'
import Login from './Pages/Login'
import Register from './Pages/Register'
import ForgotPassword from './Pages/ForgotPassword'
import ResetPassword from './Pages/ResetPassword'

import DonorOverview from './Pages/donor/Overview'
import DonorAddDonation from './Pages/donor/AddDonation'
import DonorMyListings from './Pages/donor/MyListings'
import DonorIncomingRequests from './Pages/donor/IncomingRequests'
import DonorPickupSchedule from './Pages/donor/PickupSchedule'
import DonorDonationHistory from './Pages/donor/DonationHistory'
import DonorImpactAnalytics from './Pages/donor/ImpactAnalytics'

import ReceiverOverview from './Pages/receiver/Overview'
import ReceiverNearbyDonations from './Pages/receiver/NearbyDonations'
import ReceiverMyRequests from './Pages/receiver/MyRequests'
import ReceiverPickupSchedule from './Pages/receiver/PickupSchedule'
import ReceiverDonationHistory from './Pages/receiver/DonationHistory'
import ReceiverSavedListings from './Pages/receiver/SavedListings'

import VolunteerOverview from './Pages/volunteer/Overview'
import VolunteerAvailableAssignments from './Pages/volunteer/AvailableAssignments'
import VolunteerMyPickups from './Pages/volunteer/MyPickups'
import VolunteerCollectionVerification from './Pages/volunteer/CollectionVerification'
import VolunteerDeliveryHistory from './Pages/volunteer/DeliveryHistory'
import VolunteerProfile from './Pages/volunteer/Profile'

import AdminOverview from './Pages/admin/Overview'
import AdminUserManagement from './Pages/admin/UserManagement'
import AdminDonorVerification from './Pages/admin/DonorVerification'
import AdminReceiverVerification from './Pages/admin/ReceiverVerification'
import AdminFoodListings from './Pages/admin/FoodListings'
import AdminDonationRequests from './Pages/admin/DonationRequests'
import AdminVolunteerManagement from './Pages/admin/VolunteerManagement'
import ProfileSettings from './Pages/ProfileSettings'
import Notifications from './Pages/Notifications'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="list" element={<List />} />
        <Route path="saved" element={<ProtectedRoute redirectMessage="Please log in to save donations."><Saved /></ProtectedRoute>} />
        <Route path="about" element={<About />} />
        <Route path="details/:id" element={<Details />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="/donor"
        element={(
          <ProtectedRoute allowedRole="donor">
            <DashboardLayout role="donor" />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<DonorOverview />} />
        <Route path="add-donation" element={<DonorAddDonation />} />
        <Route path="my-listings" element={<DonorMyListings />} />
        <Route path="incoming-requests" element={<DonorIncomingRequests />} />
        <Route path="pickup-schedule" element={<DonorPickupSchedule />} />
        <Route path="donation-history" element={<DonorDonationHistory />} />
        <Route path="impact-analytics" element={<DonorImpactAnalytics />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<ProfileSettings role="donor" />} />
      </Route>

      <Route
        path="/receiver"
        element={(
          <ProtectedRoute allowedRole="receiver">
            <DashboardLayout role="receiver" />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<ReceiverOverview />} />
        <Route path="nearby-donations" element={<ReceiverNearbyDonations />} />
        <Route path="my-requests" element={<ReceiverMyRequests />} />
        <Route path="pickup-schedule" element={<ReceiverPickupSchedule />} />
        <Route path="donation-history" element={<ReceiverDonationHistory />} />
        <Route path="saved-listings" element={<ReceiverSavedListings />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<ProfileSettings role="receiver" />} />
      </Route>

      <Route
        path="/volunteer"
        element={(
          <ProtectedRoute allowedRole="volunteer">
            <DashboardLayout role="volunteer" />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<VolunteerOverview />} />
        <Route path="available-assignments" element={<VolunteerAvailableAssignments />} />
        <Route path="my-pickups" element={<VolunteerMyPickups />} />
        <Route path="collection-verification" element={<VolunteerCollectionVerification />} />
        <Route path="delivery-history" element={<VolunteerDeliveryHistory />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<VolunteerProfile />} />
      </Route>

      <Route
        path="/admin"
        element={(
          <ProtectedRoute allowedRole="admin">
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="user-management" element={<AdminUserManagement />} />
        <Route path="donor-verification" element={<AdminDonorVerification />} />
        <Route path="receiver-verification" element={<AdminReceiverVerification />} />
        <Route path="food-listings" element={<AdminFoodListings />} />
        <Route path="donation-requests" element={<AdminDonationRequests />} />
        <Route path="volunteer-management" element={<AdminVolunteerManagement />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<ProfileSettings role="admin" />} />
      </Route>
    </Routes>
  )
}

export default App
