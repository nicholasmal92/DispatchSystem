import type {
  CustomerRecord,
  DriverRecord,
  InvoiceRecord,
  JobRecord,
  SettingsLink,
  TruckRecord,
} from "./types";

const now = new Date();

const customers: CustomerRecord[] = [
  {
    id: "cust-amp",
    name: "AMP Insurance",
    contactEmail: "claims@amp.com.au",
    contactPhone: "1300 000 000",
    outstandingBalance: 8700,
    lastJobId: "job-1042",
    lastJobDate: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
  },
  {
    id: "cust-nrma",
    name: "NRMA",
    contactEmail: "dispatch@nrma.com",
    contactPhone: "13 11 11",
    outstandingBalance: 3400,
    lastJobId: "job-1041",
    lastJobDate: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "cust-aami",
    name: "AAMI",
    contactEmail: "claims@aami.com.au",
    contactPhone: "13 22 44",
    outstandingBalance: 5100,
    lastJobId: "job-1039",
    lastJobDate: new Date(now.getTime() - 1000 * 60 * 360).toISOString(),
  },
  {
    id: "cust-vicroads",
    name: "VicRoads",
    contactEmail: "control@vicroads.vic.gov.au",
    outstandingBalance: 0,
    lastJobId: "job-1027",
    lastJobDate: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString(),
  },
];

// Map legacy driver status to new availability model
const drivers: DriverRecord[] = [
  {
    id: "driver-sarah",
    name: "Sarah Lee",
    availability: "assigned",
    currentJobId: "job-1042",
    hoursToday: 4.5,
    certifications: ["Heavy vehicle", "Winch level 2"],
    contactPhone: "0423 000 123",
  },
  {
    id: "driver-mark",
    name: "Mark Davis",
    availability: "assigned",
    currentJobId: "job-1039",
    hoursToday: 6.2,
    certifications: ["Heavy vehicle", "Hazmat"],
    contactPhone: "0432 111 234",
  },
  {
    id: "driver-priya",
    name: "Priya Kaur",
    availability: "available",
    hoursToday: 0,
    certifications: ["Standard", "Incident lead"],
    contactPhone: "0411 900 456",
  },
  {
    id: "driver-liam",
    name: "Liam Chen",
    availability: "break",
    hoursToday: 7.1,
    certifications: ["Standard", "Tilt tray"],
    contactPhone: "0410 234 567",
  },
];

const trucks: TruckRecord[] = [
  {
    id: "Tow-01",
    type: "heavy",
    status: "on_mission",
    location: "Eastern Fwy inbound",
    fuelPercent: 68,
    diagnosticsOk: true,
    currentJobId: "job-1040",
  },
  {
    id: "Tow-03",
    type: "standard",
    status: "delayed",
    location: "Springvale Rd",
    fuelPercent: 42,
    diagnosticsOk: false,
    currentJobId: "job-1039",
  },
  {
    id: "Tow-07",
    type: "standard",
    status: "on_mission",
    location: "Middleborough Rd",
    fuelPercent: 75,
    diagnosticsOk: true,
    currentJobId: "job-1042",
  },
  {
    id: "Tow-11",
    type: "flatbed",
    status: "ready",
    location: "Depot",
    fuelPercent: 92,
    diagnosticsOk: true,
  },
];

// Map legacy job statuses to new lifecycle (active->assigned, queued->draft, delayed->enroute for demo)
const jobs: JobRecord[] = [
  {
    id: "job-1042",
    customerId: "cust-amp",
    status: "assigned",
    pickupLocation: "Burwood Hwy and Middleborough Rd",
    dropoffLocation: "Box Hill Depot",
    etaMinutes: 18,
    assignedDriverId: "driver-sarah",
    assignedTruckId: "Tow-07",
    vehicle: { registration: "VIC1042", make: "Toyota", model: "Corolla" },
    createdAt: new Date(now.getTime() - 1000 * 60 * 15).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 2).toISOString(),
    notes: "Vehicle blocking inner lane. Confirm police clearance on arrival.",
  },
  {
    id: "job-1041",
    customerId: "cust-nrma",
    status: "draft",
    pickupLocation: "Whitehorse Rd, Blackburn",
    dropoffLocation: "Customer preferred shop",
    etaMinutes: null,
    vehicle: { registration: "VIC1041", make: "Mazda", model: "CX-5" },
    createdAt: new Date(now.getTime() - 1000 * 60 * 70).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "job-1039",
    customerId: "cust-aami",
    status: "enroute",
    pickupLocation: "Maroondah Hwy, Ringwood",
    dropoffLocation: "Eastside Salvage",
    etaMinutes: 12,
    assignedDriverId: "driver-mark",
    assignedTruckId: "Tow-03",
    vehicle: { registration: "VIC1039", make: "Ford", model: "Ranger" },
    createdAt: new Date(now.getTime() - 1000 * 60 * 180).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 6).toISOString(),
    notes: "Heavy traffic due to roadworks. Inform customer of 10 minute delay.",
  },
  {
    id: "job-1038",
    customerId: "cust-vicroads",
    status: "completed",
    pickupLocation: "Eastern Fwy, Bulleen",
    dropoffLocation: "VicRoads Recovery",
    etaMinutes: 0,
    assignedDriverId: "driver-priya",
    assignedTruckId: "Tow-11",
    vehicle: { registration: "VIC1038", make: "Honda", model: "Accord" },
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 4).toISOString(),
  },
];

const invoices: InvoiceRecord[] = [
  {
    id: "INV-2041",
    customerId: "cust-amp",
    amount: 2480,
    issuedOn: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
    dueOn: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 14).toISOString(),
    status: "pending",
    jobIds: ["job-1042"],
  },
  {
    id: "INV-2038",
    customerId: "cust-nrma",
    amount: 1760,
    issuedOn: new Date(now.getTime() - 1000 * 60 * 60 * 36).toISOString(),
    dueOn: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 13).toISOString(),
    status: "paid",
    jobIds: ["job-1041"],
  },
  {
    id: "INV-2032",
    customerId: "cust-vicroads",
    amount: 3120,
    issuedOn: new Date(now.getTime() - 1000 * 60 * 60 * 7).toISOString(),
    dueOn: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    status: "pending",
    jobIds: ["job-1038"],
  },
  {
    id: "INV-2021",
    customerId: "cust-aami",
    amount: 4090,
    issuedOn: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 24).toISOString(),
    dueOn: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    status: "overdue",
    jobIds: ["job-1039"],
  },
];

const settingsLinks: SettingsLink[] = [
  {
    key: "notifications",
    label: "Notifications",
    description: "Configure SMS, push, and email alerts for dispatchers and drivers.",
    actionLabel: "Edit alerts",
  },
  {
    key: "geofencing",
    label: "Geo-fencing",
    description: "Define service zones and automatic assignment rules for jobs.",
    actionLabel: "Manage zones",
  },
  {
    key: "driver-app",
    label: "Driver App",
    description: "Branding, permissions, and offline mode for the iOS driver app.",
    actionLabel: "Configure app",
  },
  {
    key: "compliance",
    label: "Compliance",
    description: "Upload licences, insurance documents, and inspection records.",
    actionLabel: "Manage compliance",
  },
  {
    key: "emergency",
    label: "Emergency Workflows",
    description: "Set escalation paths for priority incidents and major events.",
    actionLabel: "Review workflows",
  },
  {
    key: "integrations",
    label: "Integrations",
    description: "Connect accounting, telematics, and insurer portals.",
    actionLabel: "View integrations",
  },
];

export const mockData = {
  jobs,
  customers,
  drivers,
  trucks,
  invoices,
  settingsLinks,
};
