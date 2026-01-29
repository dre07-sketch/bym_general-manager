import { Customer, Vehicle, Employee, ServiceRecord, Appointment, Message, Feedback } from '../types';

export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Smith',
    phone: '(555) 123-4567',
    email: 'john.smith@email.com',
    address: '123 Main St, Anytown, ST 12345',
    vehicles: [],
    serviceHistory: [
      {
        id: '1',
        customerId: '1',
        vehicleId: '1',
        serviceType: 'Oil Change',
        description: 'Regular oil change with synthetic oil',
        date: '2024-11-15',
        mechanicId: '1',
        cost: 89.99,
        status: 'completed',
        parts: [],
        laborHours: 1,
        notes: 'Customer requested synthetic oil'
      }
    ],
    notes: 'Preferred customer, always pays on time',
    createdAt: '2024-01-15',
    isArchived: false
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    phone: '(555) 987-6543',
    email: 'sarah.johnson@email.com',
    address: '456 Oak Ave, Somewhere, ST 67890',
    vehicles: [],
    serviceHistory: [],
    notes: 'Requires detailed explanations of work performed',
    createdAt: '2024-02-20',
    isArchived: false
  },
  {
    id: '3',
    name: 'Mike Davis',
    phone: '(555) 456-7890',
    email: 'mike.davis@email.com',
    address: '789 Pine Rd, Elsewhere, ST 54321',
    vehicles: [],
    serviceHistory: [],
    notes: 'Fleet owner, multiple vehicles',
    createdAt: '2024-01-10',
    isArchived: false
  }
];

export const mockVehicles: Vehicle[] = [
  {
    id: '1',
    customerId: '1',
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    vin: '1HGBH41JXMN109186',
    licensePlate: 'ABC-123',
    color: 'Silver',
    mileage: 45000,
    status: 'in-service',
    currentServiceBay: 'Bay 1',
    estimatedCompletion: '2024-12-20T15:00:00',
    assignedMechanic: '1'
  },
  {
    id: '2',
    customerId: '2',
    make: 'Honda',
    model: 'Civic',
    year: 2019,
    vin: '2HGFC2F59KH123456',
    licensePlate: 'XYZ-789',
    color: 'Blue',
    mileage: 32000,
    status: 'waiting-parts',
    currentServiceBay: 'Bay 3'
  },
  {
    id: '3',
    customerId: '3',
    make: 'Ford',
    model: 'F-150',
    year: 2021,
    vin: '1FTFW1ET5MKE12345',
    licensePlate: 'DEF-456',
    color: 'Black',
    mileage: 28000,
    status: 'ready-pickup'
  }
];

export const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'Alex Rodriguez',
    role: 'mechanic',
    phone: '(555) 111-2222',
    email: 'alex.rodriguez@garage.com',
    certifications: ['ASE Master Technician', 'Hybrid Vehicle Specialist'],
    schedule: {
      monday: { start: '08:00', end: '17:00', isWorking: true },
      tuesday: { start: '08:00', end: '17:00', isWorking: true },
      wednesday: { start: '08:00', end: '17:00', isWorking: true },
      thursday: { start: '08:00', end: '17:00', isWorking: true },
      friday: { start: '08:00', end: '17:00', isWorking: true },
      saturday: { start: '09:00', end: '14:00', isWorking: true },
      sunday: { start: '00:00', end: '00:00', isWorking: false }
    },
    isAvailable: false,
    currentWorkload: 3,
    specialty: ['Engine Repair', 'Transmission', 'Electrical'],
    performanceMetrics: {
      completedJobs: 145,
      averageCompletionTime: 2.5,
      customerSatisfactionRating: 4.8,
      efficiency: 92
    },
    assignedTasks: []
  },
  {
    id: '2',
    name: 'Maria Garcia',
    role: 'service-manager',
    phone: '(555) 333-4444',
    email: 'maria.garcia@garage.com',
    certifications: ['Service Management Certification', 'Customer Relations'],
    schedule: {
      monday: { start: '07:00', end: '18:00', isWorking: true },
      tuesday: { start: '07:00', end: '18:00', isWorking: true },
      wednesday: { start: '07:00', end: '18:00', isWorking: true },
      thursday: { start: '07:00', end: '18:00', isWorking: true },
      friday: { start: '07:00', end: '18:00', isWorking: true },
      saturday: { start: '08:00', end: '16:00', isWorking: true },
      sunday: { start: '00:00', end: '00:00', isWorking: false }
    },
    isAvailable: true,
    currentWorkload: 2,
    specialty: ['Management', 'Quality Control', 'Customer Service'],
    performanceMetrics: {
      completedJobs: 89,
      averageCompletionTime: 1.8,
      customerSatisfactionRating: 4.9,
      efficiency: 95
    },
    assignedTasks: []
  },
  {
    id: '3',
    name: 'David Chen',
    role: 'mechanic',
    phone: '(555) 555-6666',
    email: 'david.chen@garage.com',
    certifications: ['ASE Certified', 'Brake Specialist', 'AC Systems'],
    schedule: {
      monday: { start: '08:00', end: '17:00', isWorking: true },
      tuesday: { start: '08:00', end: '17:00', isWorking: true },
      wednesday: { start: '08:00', end: '17:00', isWorking: true },
      thursday: { start: '08:00', end: '17:00', isWorking: true },
      friday: { start: '08:00', end: '17:00', isWorking: true },
      saturday: { start: '00:00', end: '00:00', isWorking: false },
      sunday: { start: '00:00', end: '00:00', isWorking: false }
    },
    isAvailable: true,
    currentWorkload: 1,
    specialty: ['Brakes', 'Suspension', 'AC/Heating'],
    performanceMetrics: {
      completedJobs: 98,
      averageCompletionTime: 3.2,
      customerSatisfactionRating: 4.6,
      efficiency: 88
    },
    assignedTasks: []
  }
];

export const mockAppointments: Appointment[] = [
  {
    id: '1',
    customerId: '1',
    vehicleId: '1',
    scheduledDate: '2024-12-20',
    scheduledTime: '09:00',
    serviceType: 'Oil Change',
    mechanicId: '1',
    serviceBay: 'Bay 1',
    status: 'in-progress',
    estimatedDuration: 60,
    notes: 'Customer requested synthetic oil'
  },
  {
    id: '2',
    customerId: '2',
    vehicleId: '2',
    scheduledDate: '2024-12-20',
    scheduledTime: '11:00',
    serviceType: 'Brake Inspection',
    mechanicId: '3',
    serviceBay: 'Bay 3',
    status: 'scheduled',
    estimatedDuration: 90,
    notes: 'Customer reports squeaking noise'
  }
];

export const mockMechanics = mockEmployees.filter(emp => emp.role === 'mechanic').map(emp => ({
  ...emp,
  estimatedStartTime: emp.isAvailable ? undefined : new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
}));

export const mockMessages: Message[] = [
  {
    id: '1',
    senderId: '1',
    recipientId: '2',
    subject: 'Parts Delivery Update',
    content: 'The brake pads for the Honda Civic have arrived and are ready for installation.',
    timestamp: '2024-12-20T10:30:00',
    isRead: false,
    type: 'internal'
  },
  {
    id: '2',
    senderId: 'system',
    recipientId: '1',
    subject: 'Service Reminder',
    content: 'Toyota Camry (ABC-123) is due for scheduled maintenance.',
    timestamp: '2024-12-20T08:00:00',
    isRead: true,
    type: 'system'
  },
  {
    id: '3',
    senderId: '2',
    recipientId: '1',
    subject: 'Customer Inquiry',
    content: 'Customer John Smith called asking about the status of his vehicle repair.',
    timestamp: '2024-12-19T16:45:00',
    isRead: false,
    type: 'customer'
  }
];

export const mockFeedback: Feedback[] = [
  {
    id: '1',
    customerId: '1',
    serviceRecordId: '1',
    rating: 5,
    comments: 'Excellent service! Very professional and completed on time.',
    date: '2024-12-19',
    category: 'overall',
    status: 'reviewed'
  },
  {
    id: '2',
    customerId: '2',
    serviceRecordId: '2',
    rating: 4,
    comments: 'Good work, but took longer than expected.',
    date: '2024-12-18',
    category: 'timeliness',
    status: 'pending'
  },
  {
    id: '3',
    customerId: '3',
    serviceRecordId: '3',
    rating: 3,
    comments: 'Service was okay, but communication could be better.',
    date: '2024-12-17',
    category: 'communication',
    status: 'pending'
  }
];