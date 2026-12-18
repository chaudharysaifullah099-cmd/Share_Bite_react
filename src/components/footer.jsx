import { Link } from 'react-router-dom'
import Icon from './Icon'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-4">
            <Link to="/" className="footer-brand">ShareBite</Link>
            <p className="footer-text">
              ShareBite connects food donors, receivers, and volunteers across Karachi to reduce waste and help communities eat well.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h4 className="footer-title">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/list">Browse Food</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/about">About</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h4 className="footer-title">Account</h4>
            <ul className="footer-links">
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Sign up</Link></li>
              <li><Link to="/saved">Saved Listings</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="col-12 col-lg-4">
            <h4 className="footer-title">Contact</h4>
            <ul className="footer-links footer-contact">
              <li><Icon name="mapPin" size={16} /><span>Clifton, Karachi, Pakistan</span></li>
              <li><Icon name="phone" size={16} /><span>+92 300 1234567</span></li>
              <li><Icon name="mail" size={16} /><span>hello@sharebite.pk</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
          <span>© 2026 ShareBite. Share food, reduce waste, feed communities.</span>
          <span>Made for Karachi, Pakistan.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer

