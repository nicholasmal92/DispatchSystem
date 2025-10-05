import { LuClock3, LuMapPin, LuNavigation, LuPhone, LuShieldCheck, LuTruck, LuUser } from 'react-icons/lu';
import './DriverConsolePage.css';

const activeJob = {
  id: 'BXH-1042',
  pickup: 'Burwood Hwy and Middleborough Rd, Vermont South',
  dropoff: 'Box Hill Depot - 35 Lexton Rd',
  contact: 'AMP Insurance - 1300 000 000',
  notes: 'Vehicle blocking inner lane. Confirm police clearance on arrival.',
  eta: 'Arrive by 13:18',
  driver: 'Sarah Lee',
  truck: 'Tow-07',
};

export default function DriverConsolePage() {
  return (
    <div className="driver-console">
      <div className="driver-scroll">
        <header className="driver-header">
          <h1>Driver Console</h1>
          <span>
            {activeJob.driver} - {activeJob.truck}
          </span>
        </header>

        <article className="driver-job-card">
          <h2>Job {activeJob.id}</h2>
          <div className="driver-job-meta">
            <span><LuMapPin aria-hidden /> Pickup - {activeJob.pickup}</span>
            <span><LuNavigation aria-hidden /> Drop-off - {activeJob.dropoff}</span>
            <span><LuClock3 aria-hidden /> {activeJob.eta}</span>
            <span><LuPhone aria-hidden /> {activeJob.contact}</span>
          </div>
          <div className="glass-panel" style={{ padding: '16px' }}>
            <strong>Notes</strong>
            <p style={{ margin: '8px 0 0', color: 'rgba(226, 232, 240, 0.78)', fontSize: '0.95rem' }}>{activeJob.notes}</p>
          </div>
          <div className="badge" style={{ width: 'fit-content' }}>
            <LuShieldCheck aria-hidden /> Pre-start completed
          </div>
        </article>

        <section className="glass-panel" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>Shift info</h3>
          <span><LuUser aria-hidden /> Logged in as {activeJob.driver}</span>
          <span><LuTruck aria-hidden /> Vehicle {activeJob.truck}</span>
          <p style={{ margin: 0, color: 'rgba(226, 232, 240, 0.72)', fontSize: '0.88rem' }}>
            Install as an iOS web app: tap the share button in Safari, then choose <strong>Add to Home Screen</strong>.
            Jobs, navigation, and messaging stay live even when the console is closed.
          </p>
        </section>
      </div>

      <footer className="driver-footer">
        <div className="driver-cta">
          <button className="button button-secondary" type="button">Notify dispatcher</button>
          <button className="button button-primary" type="button">Start navigation</button>
        </div>
        <div className="hint">Slide up for more actions - Pull down to refresh job feed</div>
      </footer>
    </div>
  );
}
