import { useContext, useState } from 'react'
import { AppContext } from '../AppContext';
import Dialog from '../landing/Dialog'
import { apiFetch } from '../utils/api'

export default function ReportModal() {
  const { selectedLocation, setActivePanel, refreshReports } = useContext(AppContext)
  const [status, setStatus] = useState('idle')

  async function submit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const description = values.get('description').trim()
    if (!description || status === 'saving') return
    setStatus('saving')
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...selectedLocation, type: values.get('type'), description }),
      })
      refreshReports()
      setActivePanel('reports')
    } catch {
      setStatus('error')
    }
  }

  return (
    <Dialog title="Add report" onClose={() => setActivePanel('reports')}>
      <form className="map-reports report-form" onSubmit={submit}>
        <h2>Add report</h2>
        <small>This report and the selected map point ({selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}) will be public for 24 hours. Leave out personal details.</small>
        <select aria-label="Report type" name="type">
          <option>Poorly Lit</option>
          <option>Suspicious Activity</option>
          <option>Safe Area</option>
          <option>Harassment</option>
          <option>Other</option>
        </select>
        <textarea aria-label="Description" name="description" required maxLength={500}
          placeholder="Describe what happened…" rows="4" />
        {status === 'error' && <small role="alert">Couldn’t post your report. Please try again.</small>}
        <button className="sw-btn sw-primary" disabled={status === 'saving'}>
          {status === 'saving' ? 'Posting…' : 'Post public report'}
        </button>
      </form>
    </Dialog>
  )
}
