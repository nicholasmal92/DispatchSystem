import { useState } from "react";
import { LuArrowUpRight, LuPlus } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import "./InvoicesPage.css";

export default function InvoicesPage() {
  const { invoices, customers, addInvoice } = useData();
  const [creating, setCreating] = useState(false);

  const formatCurrency = (amount: number) => `$${amount.toLocaleString("en-AU", { minimumFractionDigits: 0 })}`;

  const handleQuickInvoice = async () => {
    if (creating) return;
    setCreating(true);
    const customer = customers[0];
    await addInvoice({
      customerId: customer.id,
      amount: 1450,
      issuedOn: new Date().toISOString(),
      dueOn: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
      status: "pending",
      jobIds: [],
    });
    setCreating(false);
  };

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Invoices</h2>
          <span>Send, reconcile, and follow up billing across every carrier.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button">Sync with Xero</button>
          <button className="button button-primary" type="button" onClick={handleQuickInvoice} disabled={creating}>
            <LuPlus aria-hidden /> {creating ? "Creating" : "Quick invoice"}
          </button>
        </div>
      </div>

      <section className="glass-panel invoices-panel">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(invoice => {
              const customer = customers.find(record => record.id === invoice.customerId);
              return (
                <tr key={invoice.id}>
                  <td>{invoice.id}</td>
                  <td>{customer?.name ?? invoice.customerId}</td>
                  <td>{formatCurrency(invoice.amount)}</td>
                  <td>{new Date(invoice.issuedOn).toLocaleDateString()}</td>
                  <td>{new Date(invoice.dueOn).toLocaleDateString()}</td>
                  <td><span className={`status-pill ${invoice.status}`}>{invoice.status}</span></td>
                  <td>
                    <button className="button button-secondary" type="button">
                      View <LuArrowUpRight aria-hidden />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </MainLayout>
  );
}
