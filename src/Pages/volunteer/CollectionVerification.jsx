import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'

function CollectionVerification() {
  const [code, setCode] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!code.trim()) {
      setError('Enter a verification code or pickup reference.')
      return
    }
    if (code.trim().length < 4) {
      setError('Verification code should be at least 4 characters.')
      return
    }
    setError('')
    setSuccess(`Collection verified for code ${code.trim().toUpperCase()}. Thank you for helping ShareBite deliver safely.`)
    setCode('')
    setNotes('')
  }

  return (
    <div>
      <PageHeader title="Collection verification" description="Confirm a pickup by entering the verification code from the donor." />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 720 }}>
        {success ? (
          <div className="inline-alert-success mb-4" role="status">
            <strong>Verified!</strong> {success}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="code" className="form-label">Verification code</label>
            <input id="code" className="form-control" placeholder="e.g. SB-CLIF-2041" value={code} onChange={(e) => setCode(e.target.value)} />
            {error ? <div className="input-error">{error}</div> : null}
          </div>
          <div className="mb-4">
            <label htmlFor="notes" className="form-label">Notes (optional)</label>
            <textarea id="notes" className="form-control" rows="4" placeholder="Any pickup notes, condition, or handoff details." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-brand">
            <Icon name="badgeCheck" size={16} />
            Confirm collection
          </button>
        </form>

        <div className="soft-panel mt-4">
          <div className="fw-semibold mb-1" style={{ color: '#183a2a' }}>Demo code tip</div>
          <div className="small text-muted">Try any code like <span className="fw-semibold">SB-CLIF-2041</span> to see the success state.</div>
        </div>
      </div>
    </div>
  )
}

export default CollectionVerification
