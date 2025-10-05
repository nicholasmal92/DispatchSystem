import { useState, type FormEvent } from "react";
import { LuMapPin, LuPhone, LuSave } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import "./NewJobPage.css";

export default function NewJobPage() {
  const { customers, drivers, trucks, createJobDraft } = useData();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      await createJobDraft({
        customerId: String(data.get("customer")),
        status: "draft",
  pickupLocation: String(data.get("pickup")),
        dropoffLocation: String(data.get("dropoff")),
        etaMinutes: null,
  assignedDriverId: data.get("driver") ? String(data.get("driver")) : undefined,
  assignedTruckId: data.get("truck") ? String(data.get("truck")) : undefined,
        notes: data.get("notes") ? String(data.get("notes")) : undefined,
  vehicle: { registration: "UNKNOWN" },
      });
      event.currentTarget.reset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>New Job</h2>
          <span>Create and dispatch a towing job in moments.</span>
        </div>
      </div>

      <form className="glass-panel new-job-layout" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="customer">Customer or insurer</label>
            <select id="customer" name="customer" required defaultValue="">
              <option value="" disabled>
                Select customer
              </option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="contact">Contact phone</label>
            <input id="contact" name="contact" placeholder="1300 000 000" type="tel" required />
          </div>
          <div className="input-group">
            <label htmlFor="pickup">Pickup location</label>
            <input id="pickup" name="pickup" placeholder="Street, suburb" required />
          </div>
          <div className="input-group">
            <label htmlFor="dropoff">Drop-off location</label>
            <input id="dropoff" name="dropoff" placeholder="Workshop or depot" required />
          </div>
          <div className="input-group">
            <label htmlFor="vehicle">Vehicle details</label>
            <input id="vehicle" name="vehicle" placeholder="Make, model, registration" />
          </div>
          <div className="input-group">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" defaultValue="standard">
              <option value="standard">Standard</option>
              <option value="urgent">Urgent</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="driver">Assign driver (optional)</label>
            <select id="driver" name="driver" defaultValue="">
              <option value="">Select driver</option>
              {drivers.map(driver => (
                <option key={driver.id} value={driver.id}>
                  {driver.name} - {driver.availability}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="truck">Assign truck (optional)</label>
            <select id="truck" name="truck" defaultValue="">
              <option value="">Select truck</option>
              {trucks.map(truck => (
                <option key={truck.id} value={truck.id}>
                  {truck.id} - {truck.type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="notes">Job notes</label>
          <textarea id="notes" name="notes" placeholder="Access notes, hazards, or insurer references" />
        </div>

        <div className="form-actions">
          <button className="button button-secondary" type="button">
            <LuPhone aria-hidden /> Call customer
          </button>
          <button className="button button-secondary" type="button">
            <LuMapPin aria-hidden /> Preview map
          </button>
          <button className="button button-primary" type="submit" disabled={submitting}>
            <LuSave aria-hidden /> {submitting ? "Saving" : "Save and dispatch"}
          </button>
        </div>
      </form>
    </MainLayout>
  );
}
