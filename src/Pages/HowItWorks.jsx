import Icon from '../components/Icon'

const donorSteps = [
  ['Create your donor account', 'Sign up as a donor and add your bakery, restaurant, or household details.'],
  ['List surplus food', 'Add the item, quantity, pickup time, and location in Karachi.'],
  ['Approve a request', 'Review incoming requests and confirm who will collect the food.'],
  ['Hand off safely', 'Coordinate pickup and mark the donation as collected.'],
]

const receiverSteps = [
  ['Find nearby food', 'Browse active listings around your area, from Clifton to North Nazimabad.'],
  ['Send a request', 'Request the food your family or community center needs.'],
  ['Get confirmation', 'Track approval and pickup details from your dashboard.'],
  ['Collect the donation', 'Pick up the food at the agreed time and location.'],
]

const volunteerSteps = [
  ['Join as a volunteer', 'Create a profile with your area and availability.'],
  ['Accept an assignment', 'Choose a pickup and delivery that fits your schedule.'],
  ['Collect and verify', 'Pick up food from the donor and confirm collection.'],
  ['Deliver with care', 'Drop off the food and mark the delivery as completed.'],
]

function StepColumn({ icon, title, steps }) {
  return (
    <div className="surface-card p-4 h-100">
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="role-icon mb-0"><Icon name={icon} size={24} /></div>
        <h2 className="h4 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{title}</h2>
      </div>
      <div className="d-flex flex-column gap-3">
        {steps.map((step, index) => (
          <div key={step[0]} className="d-flex gap-3">
            <div className="step-num flex-shrink-0" style={{ width: 36, height: 36, marginBottom: 0, fontSize: '0.9rem' }}>{index + 1}</div>
            <div>
              <h3 className="h6 mb-1" style={{ fontWeight: 700 }}>{step[0]}</h3>
              <p className="text-muted mb-0 small">{step[1]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function HowItWorks() {
  return (
    <div>
      <section className="page-hero-sm">
        <div className="container">
          <span className="section-kicker">How it works</span>
          <h1 className="section-heading mb-2">Simple steps for everyone</h1>
          <p className="section-sub">ShareBite makes food sharing clear and practical for donors, receivers, and volunteers across Karachi.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <StepColumn icon="box" title="For donors" steps={donorSteps} />
            </div>
            <div className="col-12 col-lg-4">
              <StepColumn icon="heart" title="For receivers" steps={receiverSteps} />
            </div>
            <div className="col-12 col-lg-4">
              <StepColumn icon="truck" title="For volunteers" steps={volunteerSteps} />
            </div>
          </div>

          <div className="soft-panel mt-5">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-lg-8">
                <h2 className="h4 mb-2" style={{ color: '#183a2a', fontWeight: 700 }}>Safe, local, and practical</h2>
                <p className="mb-0 text-muted">Every listing includes pickup time, location, and quantity so handoffs are smooth. Our Karachi community focuses on respectful, timely food sharing.</p>
              </div>
              <div className="col-12 col-lg-4">
                <div className="d-flex gap-3 flex-wrap">
                  <div className="d-flex align-items-center gap-2 small fw-semibold text-muted"><Icon name="badgeCheck" size={18} className="text-success" />Verified users</div>
                  <div className="d-flex align-items-center gap-2 small fw-semibold text-muted"><Icon name="mapPin" size={18} className="text-success" />Local pickups</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HowItWorks
