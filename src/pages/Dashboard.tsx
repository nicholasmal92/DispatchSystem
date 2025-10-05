import { Link } from "react-router-dom";
import {
  LuClipboardCheck,
  LuTrendingUp,
  LuClock3,
  LuMapPin,
  LuTruck,
  LuUsers,
  LuDollarSign,
  LuSettings,
  LuCirclePlus,
  LuSmartphone,
} from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import StatusBadge from "../components/StatusBadge";
import "./Dashboard.css";

export default function Dashboard() {
  const { jobs, drivers, trucks, invoices, customers } = useData();

  // Map new lifecycle to legacy dashboard buckets
  const activeJobs = jobs.filter(job => ["assigned", "enroute", "on_scene", "towing"].includes(job.status));
  const queuedJobs = jobs.filter(job => job.status === "draft");
  const delayedJobs = jobs.filter(job => job.status === "enroute" && (job.etaMinutes ?? 0) > 10); // simplistic example
  const revenueToday = invoices
    .filter(invoice => new Date(invoice.issuedOn).toDateString() === new Date().toDateString())
    .reduce((total, invoice) => total + invoice.amount, 0);

  const stats = [
    { label: "Active Jobs", value: `${activeJobs.length}`, trend: `${queuedJobs.length} queued`, tone: "positive" as const, icon: <LuClipboardCheck /> },
    {
      label: "Average ETA",
      value: activeJobs.length
        ? `${Math.round(
            activeJobs.reduce((sum, job) => sum + (job.etaMinutes ?? 0), 0) / activeJobs.length,
          )} min`
        : "-",
      trend: delayedJobs.length ? `${delayedJobs.length} delayed` : "On schedule",
      tone: delayedJobs.length ? (delayedJobs.length > 1 ? "danger" : "warning") : "positive",
      icon: <LuClock3 />,
    },
    {
      label: "Fleet Online",
      value: `${trucks.filter(truck => truck.status !== "maintenance").length} / ${trucks.length}`,
  trend: `${drivers.filter(driver => driver.availability === "available").length} available drivers`,
      tone: "positive" as const,
      icon: <LuTruck />,
    },
    {
      label: "Revenue (Today)",
      value: revenueToday ? `$${(revenueToday / 1000).toFixed(1)}k` : "$0",
      trend: `${invoices.filter(invoice => invoice.status === "pending").length} pending invoices`,
      tone: "positive" as const,
      icon: <LuTrendingUp />,
    },
  ];

  const nextActions = [
    { label: "Dispatch New Job", path: "/jobs/new", icon: <LuCirclePlus />, meta: "Create tow requests in under two minutes." },
    { label: "Active Jobs", path: "/jobs", icon: <LuClipboardCheck />, meta: "Monitor status and update progress." },
    { label: "Live Map", path: "/map", icon: <LuMapPin />, meta: "View trucks, drivers, and incidents." },
    { label: "Drivers", path: "/drivers", icon: <LuUsers />, meta: "Check availability and certifications." },
    { label: "Fleet Health", path: "/trucks", icon: <LuTruck />, meta: "Maintenance, compliance, availability." },
    { label: "Invoices", path: "/invoices", icon: <LuDollarSign />, meta: "Bill insurers and follow up aging jobs." },
    { label: "Driver App", path: "/driver", icon: <LuSmartphone />, meta: "Push live jobs to the iOS driver app." },
    { label: "Settings", path: "/settings", icon: <LuSettings />, meta: "Integrations, alerts, automation rules." },
  ];

  const topQueued = jobs
    .filter(job => job.status === "draft")
    .slice(0, 3)
    .map(job => ({
      job,
      customer: customers.find(customer => customer.id === job.customerId)?.name ?? "Unknown",
    }));

  return (
    <MainLayout>
      <div className="dashboard">
        <section className="dashboard-hero">
          <div className="dashboard-hero-content">
            <h2>Turn breakdowns into coordinated rescues.</h2>
            <p>
              Launch jobs, track trucks, and sync instantly with drivers using the new mobile console. Your entire
              towing operation stays connected in one live command centre.
            </p>
            <div className="dashboard-hero-actions">
              <Link className="dashboard-cta primary" to="/jobs/new">
                <LuCirclePlus aria-hidden /> Create Job
              </Link>
              <Link className="dashboard-cta secondary" to="/driver">
                <LuSmartphone aria-hidden /> Open Driver App
              </Link>
            </div>
          </div>
        </section>

        <section className="dashboard-stats">
          {stats.map(stat => (
            <article key={stat.label} className="dashboard-stat-card">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <div className={`dashboard-stat-trend ${stat.tone}`}>
                <span aria-hidden>{stat.icon}</span>
                <span>{stat.trend}</span>
              </div>
            </article>
          ))}
        </section>

        {topQueued.length ? (
          <section className="glass-panel dashboard-queued">
            <header>
              <h3>Queued jobs needing dispatch</h3>
              <span>{topQueued.length} waiting</span>
            </header>
            <ul>
              {topQueued.map(({ job, customer }) => (
                <li key={job.id}>
                  <div>
                    <strong>{job.id}</strong>
                    <span>{customer}</span>
                  </div>
                  <StatusBadge status={job.status}>{job.status}</StatusBadge>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="dashboard-tiles">
          {nextActions.map(tile => (
            <Link key={tile.path} to={tile.path} className="dashboard-tile">
              <div className="dashboard-tile-icon" aria-hidden>
                {tile.icon}
              </div>
              <div className="dashboard-tile-label">{tile.label}</div>
              <div className="dashboard-tile-meta">{tile.meta}</div>
            </Link>
          ))}
        </section>
      </div>
    </MainLayout>
  );
}
