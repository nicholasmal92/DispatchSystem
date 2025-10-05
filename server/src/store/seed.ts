import {
  DriverAnalyticsSummary,
  DriverCommissionSummary,
  DriverMessage,
  DriverProfile,
  FleetTruck,
  JobRecord,
  MaintenanceTask,
} from '../domain/types';
import { randomId } from '../util/randomId';

const now = () => new Date().toISOString();
const minutesAgo = (mins: number) => new Date(Date.now() - mins * 60 * 1000).toISOString();
const hoursAgo = (hrs: number) => new Date(Date.now() - hrs * 3600 * 1000).toISOString();
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 3600 * 1000).toISOString();

export function seedJobs(): JobRecord[] {
  const assigned: JobRecord = {
    id: randomId('job'),
    status: 'assigned',
    createdAt: daysAgo(2),
    updatedAt: hoursAgo(3),
    customerId: 'cust-bhs-motors',
    assignedDriverId: 'driver-alex',
    assignedTruckId: 'truck-alpha',
    assignedAt: daysAgo(1),
    pickupLocation: '612 High St, Kew',
    dropoffLocation: 'Box Hill Storage Depot',
    vehicle: { registration: 'BHT-248', make: 'Toyota', model: 'Corolla' },
    etaMinutes: 25,
    instructions: 'Customer waiting curbside, car blocked by traffic.',
    notifyStrategy: 'auto',
    notifyCustomerOn: ['assigned', 'enroute', 'completed'],
    auditTrail: [],
  };

  const enroute: JobRecord = {
    id: randomId('job'),
    status: 'enroute',
    createdAt: daysAgo(1),
    updatedAt: hoursAgo(1.5),
    customerId: 'cust-eastern-freeway',
    assignedDriverId: 'driver-alex',
    assignedTruckId: 'truck-alpha',
    assignedAt: daysAgo(1),
    enrouteAt: hoursAgo(1.5),
    pickupLocation: 'Eastern Fwy Exit 9',
    dropoffLocation: 'Box Hill Workshop',
    vehicle: { registration: 'VIC-912', make: 'Ford', model: 'Ranger' },
    etaMinutes: 12,
    notifyStrategy: 'auto',
    notifyCustomerOn: ['assigned', 'enroute', 'completed'],
    auditTrail: [],
  };

  const completed: JobRecord = {
    id: randomId('job'),
    status: 'completed',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(4.5),
    customerId: 'cust-nunawading',
    assignedDriverId: 'driver-alex',
    assignedTruckId: 'truck-alpha',
    assignedAt: daysAgo(5),
    enrouteAt: daysAgo(5),
    onSceneAt: daysAgo(5),
    towingAt: daysAgo(5),
    completedAt: daysAgo(4.5),
    pickupLocation: 'Whitehorse Rd, Nunawading',
    dropoffLocation: 'Rowville Auctions',
    vehicle: { registration: 'NSW-552', make: 'Mercedes', model: 'Sprinter' },
    notifyStrategy: 'auto',
    notifyCustomerOn: ['assigned', 'completed'],
    auditTrail: [],
  };

  const draft: JobRecord = {
    id: randomId('job'),
    status: 'draft',
    createdAt: now(),
    updatedAt: now(),
    customerId: 'cust-direct',
    pickupLocation: 'Canterbury Rd BP',
    dropoffLocation: 'Box Hill HQ',
    vehicle: { registration: 'UNKNOWN', make: 'Unknown' },
    notifyStrategy: 'auto',
    notifyCustomerOn: ['assigned', 'enroute', 'completed'],
    auditTrail: [],
  };

  return [assigned, enroute, completed, draft];
}

export function seedDrivers(): DriverProfile[] {
  return [
    {
      id: 'driver-alex',
      name: 'Alex Carter',
      email: 'alex.carter@boxhilltowing.com',
      phone: '+61 400 123 456',
      avatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
      status: 'on_mission',
      currentJobId: undefined,
      primaryTruckId: 'truck-alpha',
      shiftStartedAt: hoursAgo(4),
      hoursDrivenToday: 5.2,
      certifications: ['Tow Operator Level 3', 'Hazmat Awareness'],
    },
    {
      id: 'driver-sam',
      name: 'Sam Lee',
      email: 'sam.lee@boxhilltowing.com',
      phone: '+61 400 654 321',
      status: 'standby',
      currentJobId: undefined,
      primaryTruckId: 'truck-bravo',
      shiftStartedAt: hoursAgo(1),
      hoursDrivenToday: 1.1,
      certifications: ['Tow Operator Level 2'],
    },
  ];
}

export function seedTrucks(): FleetTruck[] {
  return [
    {
      id: 'truck-alpha',
      callsign: 'Alpha 1',
      type: 'flatbed',
      status: 'on_mission',
      driverId: 'driver-alex',
      location: { lat: -37.8199, lng: 145.1226 },
      heading: 135,
      fuelPercent: 72,
      diagnosticsOk: true,
      lastReportedAt: minutesAgo(8),
    },
    {
      id: 'truck-bravo',
      callsign: 'Bravo 2',
      type: 'standard',
      status: 'ready',
      driverId: 'driver-sam',
      location: { lat: -37.8082, lng: 145.082 },
      heading: 15,
      fuelPercent: 88,
      diagnosticsOk: true,
      lastReportedAt: minutesAgo(12),
    },
    {
      id: 'truck-charlie',
      callsign: 'Charlie 3',
      type: 'heavy',
      status: 'maintenance',
      location: { lat: -37.835, lng: 145.15 },
      heading: 0,
      fuelPercent: 54,
      diagnosticsOk: false,
      lastReportedAt: minutesAgo(60),
    },
  ];
}

export function seedMessages(): DriverMessage[] {
  return [
    {
      id: randomId('msg'),
      driverId: 'driver-alex',
      direction: 'dispatch',
      body: 'Reminder to grab pre-start checklist before rolling out.',
      createdAt: hoursAgo(5),
      read: true,
    },
    {
      id: randomId('msg'),
      driverId: 'driver-alex',
      direction: 'driver',
      body: 'Checklist done. Heading to High St pickup now.',
      createdAt: hoursAgo(4.8),
    },
    {
      id: randomId('msg'),
      driverId: 'driver-alex',
      direction: 'dispatch',
      body: 'Copy that. Customer advised of 25 min ETA. Send photo if vehicle blocked.',
      createdAt: hoursAgo(4.7),
    },
    {
      id: randomId('msg'),
      driverId: 'driver-alex',
      direction: 'driver',
      body: 'Vehicle wedged between poles. Need second truck?',
      createdAt: hoursAgo(2),
      attachments: [
        {
          id: randomId('img'),
          type: 'photo',
          url: 'https://images.unsplash.com/photo-1529429617124-aee2a1a1d577?auto=format&fit=crop&w=600&q=60',
        },
      ],
    },
  ];
}

export function seedMaintenance(): MaintenanceTask[] {
  return [
    {
      id: randomId('maint'),
      truckId: 'truck-alpha',
      title: 'Daily pre-start checklist',
      category: 'safety',
      severity: 'low',
      status: 'in_progress',
      dueDate: new Date().toISOString().split('T')[0] + 'T08:00:00.000Z',
      notes: 'Finish tyre pressure log before first job.',
    },
    {
      id: randomId('maint'),
      truckId: 'truck-alpha',
      title: 'Winch cable inspection',
      category: 'mechanical',
      severity: 'medium',
      status: 'pending',
      dueDate: daysFromNow(3),
    },
    {
      id: randomId('maint'),
      truckId: 'truck-charlie',
      title: 'Hydraulics leak follow-up',
      category: 'mechanical',
      severity: 'high',
      status: 'pending',
      dueDate: daysFromNow(1),
    },
    {
      id: randomId('maint'),
      truckId: 'truck-alpha',
      title: 'Logbook submission',
      category: 'admin',
      severity: 'low',
      status: 'completed',
      dueDate: daysAgo(7),
      completedAt: daysAgo(6.5),
      completedBy: 'driver-alex',
    },
  ];
}

export function seedCommissionSummaries(): DriverCommissionSummary[] {
  return [
    {
      driverId: 'driver-alex',
      weekOf: '2025-05-05',
      totalEarned: 1845,
      pending: 320,
      paidToDate: 1540,
      breakdown: [
        { label: 'Base jobs', amount: 1045 },
        { label: 'Afterhours callouts', amount: 480 },
        { label: 'Damage recovery surcharge', amount: 220 },
        { label: 'Tolls reimbursements', amount: 100 },
      ],
      history: [
        { weekOf: '2025-04-28', amount: 1620 },
        { weekOf: '2025-04-21', amount: 1710 },
        { weekOf: '2025-04-14', amount: 1475 },
      ],
      lastUpdated: now(),
    },
  ];
}

export function seedAnalytics(): DriverAnalyticsSummary[] {
  return [
    {
      driverId: 'driver-alex',
      rangeLabel: 'Last 30 days',
      jobsCompleted: 48,
      avgResponseMinutes: 14,
      onTimeRate: 0.92,
      customerSatisfaction: 4.7,
      incidentCount: 1,
      jobWinRate: 0.68,
      insights: [
        { label: 'On-time streak', value: '12 jobs', trend: 'up' },
        { label: 'Afterhours closes', value: '8 wins', trend: 'up' },
        { label: 'Idle time per job', value: '11 min', trend: 'down' },
      ],
    },
  ];
}
