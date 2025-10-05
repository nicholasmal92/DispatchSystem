import { LuClock3, LuDollarSign, LuMail, LuPhone } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import "./CustomersPage.css";

export default function CustomersPage() {
  const { customers, jobs, invoices } = useData();

  const latestJob = (jobId?: string) => {
    if (!jobId) return "No jobs recorded";
    const record = jobs.find(job => job.id === jobId);
    if (!record) return "No jobs recorded";
    return `${record.pickupLocation} -> ${record.dropoffLocation}`;
  };

  const amountDisplay = (value: number) =>
    value ? `$${value.toLocaleString("en-AU", { minimumFractionDigits: 0 })}` : "On account";

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Customers</h2>
          <span>Carriers, insurers, and partners with active agreements.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button">Import contacts</button>
          <button className="button button-primary" type="button">Add customer</button>
        </div>
      </div>

      <section className="customers-grid">
        {customers.map(customer => {
          const customerInvoices = invoices.filter(invoice => invoice.customerId === customer.id);
          const lastInvoice = customerInvoices[0];
          return (
            <article key={customer.id} className="customer-card">
              <h3>{customer.name}</h3>
              <span><LuMail aria-hidden /> {customer.contactEmail}</span>
              {customer.contactPhone ? <span><LuPhone aria-hidden /> {customer.contactPhone}</span> : null}
              <span><LuClock3 aria-hidden /> {latestJob(customer.lastJobId)}</span>
              <div className="badge"><LuDollarSign aria-hidden /> {amountDisplay(customer.outstandingBalance)} outstanding</div>
              {lastInvoice ? (
                <div className="customer-invoice">
                  Last invoice {lastInvoice.id} - {lastInvoice.status}
                </div>
              ) : null}
            </article>
          );
        })}
      </section>
    </MainLayout>
  );
}
