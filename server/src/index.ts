import express from "express";
import cors from "cors";
import { mockData } from "../../src/data/mockData";
import type {
  InvoiceRecord,
  JobRecord,
  JobStatus,
} from "../../src/data/types";

const app = express();
app.use(cors());
app.use(express.json());

const store = {
  jobs: [...mockData.jobs],
  customers: [...mockData.customers],
  drivers: [...mockData.drivers],
  trucks: [...mockData.trucks],
  invoices: [...mockData.invoices],
};

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/api/snapshot", (_req, res) => {
  res.json(store);
});

app.post("/api/jobs", (req, res) => {
  const payload = req.body as Partial<JobRecord>;
  if (!payload.customerId || !payload.pickupLocation || !payload.dropoffLocation) {
    return res.status(400).json({ error: "Missing required job fields" });
  }
  const now = new Date().toISOString();
  const id = `job-${Math.floor(Math.random() * 9000) + 1100}`;
  const record: JobRecord = {
    id,
    customerId: payload.customerId,
    status: (payload.status ?? "queued") as JobStatus,
    pickupLocation: payload.pickupLocation,
    dropoffLocation: payload.dropoffLocation,
    etaMinutes: payload.etaMinutes ?? null,
    driverId: payload.driverId ?? null,
    truckId: payload.truckId ?? null,
    createdAt: now,
    updatedAt: now,
    notes: payload.notes,
  };
  store.jobs.unshift(record);
  res.status(201).json(record);
});

app.patch("/api/jobs/:id", (req, res) => {
  const job = store.jobs.find(item => item.id === req.params.id);
  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }
  Object.assign(job, req.body, { updatedAt: new Date().toISOString() });
  res.json(job);
});

app.post("/api/invoices", (req, res) => {
  const payload = req.body as Omit<InvoiceRecord, "id">;
  const record: InvoiceRecord = {
    ...payload,
    id: `INV-${Math.floor(Math.random() * 9000) + 2000}`,
  };
  store.invoices.unshift(record);
  res.status(201).json(record);
});

const port = process.env.PORT ?? 4000;
app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
