import Icon from '../components/Icon'
import { useContext } from 'react'
import { DonationsContext } from '../context/DonationsContext'

function About() {
  const { donations } = useContext(DonationsContext)
  return (
    <div>
      <section className="page-hero-sm">
        <div className="container">
          <span className="section-kicker">About ShareBite</span>
          <h1 className="section-heading mb-2">Food sharing, built for Karachi</h1>
          <p className="section-sub">We&apos;re making it easier for good food to reach people instead of landfills.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-lg-6">
              <img src="/volunteers.jpg" alt="ShareBite volunteers in Karachi" className="img-fluid rounded-4 border" style={{ minHeight: 320, objectFit: 'cover', width: '100%' }} />
            </div>
            <div className="col-12 col-lg-6">
              <span className="section-kicker">Our mission</span>
              <h2 className="section-heading">Connecting surplus with need</h2>
              <p className="text-muted">
                ShareBite is a food donation and sharing platform for Karachi, Pakistan. Donors list extra food, receivers request it, and volunteers help with pickup and delivery.
              </p>
              <p className="text-muted mb-0">
                From bakeries in Clifton to community kitchens in Gulshan-e-Iqbal, we help neighborhoods share responsibly, reduce food waste, and support families with dignity.
              </p>
            </div>
          </div>

          <div className="row g-4 mt-1">
            <div className="col-6 col-lg-3">
              <div className="stat-card text-center">
                <div className="stat-value">{donations.length}</div>
                <p className="stat-label">Active listings</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card text-center">
                <div className="stat-value">{new Set(donations.map((item) => item.donor?._id).filter(Boolean)).size}</div>
                <p className="stat-label">Active donors</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card text-center">
                <div className="stat-value">{new Set(donations.map((item) => item.category)).size}</div>
                <p className="stat-label">Food categories</p>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="stat-card text-center">
                <div className="stat-value">{new Set(donations.map((item) => item.place)).size}</div>
                <p className="stat-label">Areas represented</p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <span className="section-kicker">Our values</span>
            <h2 className="section-heading">What guides ShareBite</h2>
            <div className="row g-4">
              <div className="col-12 col-md-4">
                <div className="step-card">
                  <div className="value-icon"><Icon name="hand" size={24} /></div>
                  <h3>Community first</h3>
                  <p>We build trust between donors, receivers, and volunteers so help feels local, respectful, and human.</p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="step-card">
                  <div className="value-icon"><Icon name="shield" size={24} /></div>
                  <h3>Safety and dignity</h3>
                  <p>Clear pickup details, verified accounts, and thoughtful handoffs help food reach people safely.</p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="step-card">
                  <div className="value-icon"><Icon name="leaf" size={24} /></div>
                  <h3>Less waste</h3>
                  <p>Every rescued meal reduces waste and makes Karachi&apos;s food ecosystem a little more sustainable.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
