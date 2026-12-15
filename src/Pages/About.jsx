import { donations, categories } from '../Data/data'

function About() {
  const donorCount = new Set(donations.map((d) => d.donor)).size

  return (
    <div>
      <h1 className="h3 mb-3">About ShareBite</h1>
      <p className="text-muted">
        ShareBite is a food sharing platform. Donors list extra food, receivers request it,
        and volunteers help with pickup and delivery.
      </p>

      <div className="row g-3 mt-2">
        <div className="col-12 col-md-4">
          <div className="card p-3 text-center">
            <div className="display-6">{donations.length}</div>
            <div className="text-muted">Donations listed</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card p-3 text-center">
            <div className="display-6">{donorCount}</div>
            <div className="text-muted">Donors</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card p-3 text-center">
            <div className="display-6">{categories.length}</div>
            <div className="text-muted">Categories</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About