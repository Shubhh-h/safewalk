import { useContext } from 'react'
import { X } from 'lucide-react'
import { AppContext } from '../AppContext';

export default function CommunityReports() {
  const { setActivePanel, communityReports, reportStatus, refreshReports, setReportFocus,
    selectedLocation, setReportsVisible, setSafetyScore } = useContext(AppContext)

  function showReport(report) {
    setReportsVisible(true)
    setSafetyScore(null)
    setReportFocus({ lat: report.lat, lng: report.lng })
    setActivePanel(null)
  }

  return (
    <aside className="glass-panel map-reports reports-list" aria-label="Community reports">
      <div className="report-heading">
        <h2>Community reports</h2>
        <button onClick={() => setActivePanel(null)} aria-label="Close reports"><X size={20} /></button>
      </div>
      <small>{selectedLocation ? 'Your selected point will be used for a new report.' : 'Select a point on the map to add a report.'}</small>
      {selectedLocation && <button className="report-primary" onClick={() => setActivePanel('add-report')}>Add report</button>}
      <div role="status">
        {reportStatus === 'loading' && 'Loading reports…'}
        {reportStatus === 'error' && 'Couldn’t load reports. Check the connection and try again.'}
        {reportStatus === 'ready' && !communityReports.length && 'No active reports.'}
      </div>
      {reportStatus === 'ready' && communityReports.map(report => (
        <article key={report.id}>
          <h3>{report.type}</h3>
          <p>{report.description}</p>
          <button onClick={() => showReport(report)}>View on map</button>
        </article>
      ))}
      <button className="report-refresh" disabled={reportStatus === 'loading'} onClick={refreshReports}>
        {reportStatus === 'error' ? 'Retry' : 'Refresh reports'}
      </button>
    </aside>
  )
}
