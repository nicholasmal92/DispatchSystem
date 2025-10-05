import { useMemo, useState } from "react";
import { LuClock3, LuFilter, LuMapPin, LuRefreshCw, LuRoute, LuTruck } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import StatusBadge from "../components/StatusBadge";
import type { JobRecord, JobStatus } from "../data/types";
import "./JobsPage.css";

// UI still shows legacy labels; map them to underlying lifecycle subset.
type LegacyFilter = 'all' | 'queued' | 'active' | 'delayed' | 'completed';
const statusFilters: Array<{ label: string; value: LegacyFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Queued', value: 'queued' },
  { label: 'Active', value: 'active' },
  { label: 'Delayed', value: 'delayed' },
  { label: 'Completed', value: 'completed' },
];

export default function JobsPage() {
  const { jobs, drivers, trucks, customers, updateJobStatus, refresh, loading, assignJob } = useData();
  const [pendingAssign, setPendingAssign] = useState<string | null>(null);
  const [driverSelect, setDriverSelect] = useState<Record<string,string>>({});
  const [truckSelect, setTruckSelect] = useState<Record<string,string>>({});
  const [filter, setFilter] = useState<LegacyFilter>('all');

  const filteredJobs = useMemo(() => {
    const list = filter === 'all' ? jobs : jobs.filter(job => job.status === filter);
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [jobs, filter]);

  const lookupDriver = (id?: string | null) => drivers.find(driver => driver.id === id);
  const lookupTruck = (id?: string | null) => trucks.find(truck => truck.id === id);
  const lookupCustomer = (id: string) => customers.find(customer => customer.id === id);

  const handleStatusChange = async (job: JobRecord, nextStatus: JobStatus) => {
    if (job.status === nextStatus) return;
    await updateJobStatus(job.id, { status: nextStatus });
  };

  const handleAssign = async (job: JobRecord) => {
    const dId = driverSelect[job.id];
    const tId = truckSelect[job.id];
    if (!dId || !tId) return;
    setPendingAssign(job.id);
    try {
      await assignJob(job.id, dId, tId);
      await refresh();
    } finally {
      setPendingAssign(null);
    }
  };

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Live Jobs</h2>
          <span>Track every dispatch from intake to drop-off.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button" onClick={() => refresh()} disabled={loading}>
            <LuRefreshCw aria-hidden /> {loading ? "Refreshing" : "Refresh feed"}
          </button>
          <button className="button button-primary" type="button">
            <LuTruck aria-hidden /> Create job
          </button>
        </div>
      </div>

      <section className="glass-panel jobs-controls">
        <div className="jobs-filter">
          <LuFilter aria-hidden />
          <span>Status</span>
          <div className="jobs-filter-options">
            {statusFilters.map(option => (
              <button
                key={option.value}
                type="button"
                className={option.value === filter ? "active" : undefined}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="jobs-list">
        {filteredJobs.map(job => {
          const driver = lookupDriver((job as any).assignedDriverId ?? undefined);
          const truck = lookupTruck((job as any).assignedTruckId ?? undefined);
          const customer = lookupCustomer(job.customerId);
          return (
            <article key={job.id} className="job-card">
              <div className="job-card-header">
                <div>
                  <h3>{job.id}</h3>
                  <span className="job-card-customer">{customer?.name ?? "Unassigned customer"}</span>
                </div>
                <StatusBadge status={job.status}>{job.status}</StatusBadge>
              </div>
              <div className="job-card-meta">
                <div><LuMapPin aria-hidden /> Pickup - {job.pickupLocation}</div>
                <div><LuRoute aria-hidden /> Drop-off - {job.dropoffLocation}</div>
                <div><LuClock3 aria-hidden />
                  {job.etaMinutes !== null ? `ETA - ${job.etaMinutes} min` : "ETA pending"}
                </div>
              </div>
              {job.notes ? <p className="job-card-notes">{job.notes}</p> : null}
              <div className="job-card-footer">
                <span className="badge">
                  <LuTruck aria-hidden /> {truck ? `${truck.id} - ${truck.type}` : "Unassigned"}
                </span>
                <span className="badge">Driver - {driver ? driver.name : "Unassigned"}</span>
                <time className="job-card-time" dateTime={job.createdAt}>
                  Created {new Date(job.createdAt).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" })}
                </time>
              </div>
              {(job.status === 'draft') && (
                <div className="job-card-assign">
                  <select
                    value={driverSelect[job.id] || ''}
                    onChange={e => setDriverSelect(prev => ({ ...prev, [job.id]: e.target.value }))}
                  >
                    <option value="">Select driver</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <select
                    value={truckSelect[job.id] || ''}
                    onChange={e => setTruckSelect(prev => ({ ...prev, [job.id]: e.target.value }))}
                  >
                    <option value="">Select truck</option>
                    {trucks.map(t => (
                      <option key={t.id} value={t.id}>{t.id} - {t.type}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={pendingAssign === job.id || !driverSelect[job.id] || !truckSelect[job.id]}
                    onClick={() => handleAssign(job)}
                    className="button button-primary"
                  >
                    {pendingAssign === job.id ? 'Assigning...' : 'Assign'}
                  </button>
                </div>
              )}
              <div className="job-card-status">
                {(["queued", "active", "delayed", "completed"] as JobStatus[]).map(option => (
                  <button
                    key={option}
                    type="button"
                    className={option === job.status ? "selected" : undefined}
                    onClick={() => handleStatusChange(job, option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </MainLayout>
  );
}
