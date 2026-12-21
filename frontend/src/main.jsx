import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/global.css'
import App from './App.jsx'
import SavedProvider from './context/SavedProvider'
import AuthProvider from './context/AuthProvider'
import DonationsProvider from './context/DonationsProvider'
import ScrollToTop from './components/ScrollToTop'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DonationsProvider>
          <SavedProvider>
            <ScrollToTop />
            <App />
          </SavedProvider>
        </DonationsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
