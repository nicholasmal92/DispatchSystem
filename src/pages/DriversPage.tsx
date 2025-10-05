import { LuClock3, LuPhoneCall, LuShieldCheck } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import StatusBadge from "../components/StatusBadge";
import "./DriversPage.css";

export default function DriversPage() {
  const { drivers, jobs } = useData();

  const getJobSummary = (jobId?: string) => {
    if (!jobId) return "No active job";
    const job = jobs.find(item => item.id === jobId);
    if (!job) return "No active job";
    return `${job.pickupLocation} ? ${job.dropoffLocation}`;
  };

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Drivers</h2>
          <span>Availability, certifications, and fatigue management at a glance.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button">Download roster</button>
          <button className="button button-primary" type="button">Invite driver</button>
        </div>
      </div>

      <section className="drivers-grid">
        {drivers.map(driver => (
          <article key={driver.id} className="driver-card">
            <div className="driver-card-header">
              <h3>{driver.name}</h3>
              <StatusBadge
                status={
                  driver.availability === "assigned"
                    ? "assigned"
                    : driver.availability === "available"
                    ? "draft"
                    : driver.availability === "break"
                    ? "cancelled"
                    : "completed"
                }
              >
                {driver.availability === "assigned"
                  ? "On duty"
                  : driver.availability === "available"
                  ? "Available"
                  : driver.availability === "break"
                  ? "On break"
                  : driver.availability}
              </StatusBadge>
            </div>
            <span className="driver-status">{getJobSummary(driver.currentJobId)}</span>
            <div className="badge"><LuClock3 aria-hidden /> {driver.hoursToday.toFixed(1)} hours today</div>
            <div className="badge"><LuShieldCheck aria-hidden /> {driver.certifications.join(", ")}</div>
            {driver.contactPhone ? (
              <div className="badge"><LuPhoneCall aria-hidden /> {driver.contactPhone}</div>
            ) : null}
            <div className="driver-actions">
              <button className="button button-secondary" type="button">Message</button>
              <button className="button button-primary" type="button">Assign job</button>
            </div>
          </article>
        ))}
      </section>
    </MainLayout>
  );
}

