import { LuActivity, LuFuel, LuMapPin, LuTriangleAlert } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import StatusBadge from "../components/StatusBadge";
import type { JobStatus } from "../data/types";
import "./TrucksPage.css";

export default function TrucksPage() {
  const { trucks, jobs } = useData();

  const statusToBadge = (status: string): { label: string; tone: JobStatus } => {
    switch (status) {
      case "on-mission":
        return { label: "On mission", tone: "active" };
      case "ready":
        return { label: "Ready", tone: "queued" };
      case "maintenance":
        return { label: "Maintenance", tone: "delayed" };
      case "delayed":
        return { label: "Delayed", tone: "delayed" };
      default:
        return { label: status, tone: "queued" };
    }
  };

  const jobSummary = (jobId?: string) => {
    if (!jobId) return "No assigned job";
    const job = jobs.find(item => item.id === jobId);
    if (!job) return "No assigned job";
    return `${job.pickupLocation} -> ${job.dropoffLocation}`;
  };

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Fleet Status</h2>
          <span>Monitor availability, location, and maintenance readiness.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button">Maintenance planner</button>
          <button className="button button-primary" type="button">Add vehicle</button>
        </div>
      </div>

      <section className="fleet-grid">
        {trucks.map(truck => {
          const badge = statusToBadge(truck.status);
          return (
            <article key={truck.id} className="fleet-card">
              <div className="fleet-card-header">
                <h3>{truck.id}</h3>
                <StatusBadge status={badge.tone}>{badge.label}</StatusBadge>
              </div>
              <span className="fleet-type">{truck.type}</span>
              <span className="fleet-job">{jobSummary(truck.currentJobId)}</span>
              <div className="badge"><LuMapPin aria-hidden /> {truck.location}</div>
              <div className="badge"><LuFuel aria-hidden /> Fuel {truck.fuelPercent}%</div>
              <div className="badge">
                {truck.diagnosticsOk ? <LuActivity aria-hidden /> : <LuTriangleAlert aria-hidden />}
                {truck.diagnosticsOk ? "Diagnostics normal" : "Diagnostics check required"}
              </div>
            </article>
          );
        })}
      </section>
    </MainLayout>
  );
}



