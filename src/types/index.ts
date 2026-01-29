export interface Customer {
  status: string;
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  vehicles: Vehicle[];
  serviceHistory: ServiceRecord[];
  notes: string;
  createdAt: string;
  isArchived: boolean;
}


export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year?: number;
  licensePlate: string;
  vin: string;
  color: string;
  mileage?: number;
  imageUrl?: string;
  // Optional backend fields
  customerId?: string;
  status?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isAvailable: boolean;
  specialty: string[];
  currentWorkload: number;
  performanceMetrics: {
    completedJobs: number;
    averageCompletionTime: number;
    customerSatisfactionRating: number;
    efficiency: number;
  };
  certifications: string[];
  schedule: {
    [day: string]: {
      isWorking: boolean;
      start: string;
      end: string;
    };
  };
  image?: string; // ✅ Add this line
}

export interface WorkSchedule {
  monday: { start: string; end: string; isWorking: boolean };
  tuesday: { start: string; end: string; isWorking: boolean };
  wednesday: { start: string; end: string; isWorking: boolean };
  thursday: { start: string; end: string; isWorking: boolean };
  friday: { start: string; end: string; isWorking: boolean };
  saturday: { start: string; end: string; isWorking: boolean };
  sunday: { start: string; end: string; isWorking: boolean };
}

export interface PerformanceMetrics {
  completedJobs: number;
  averageCompletionTime: number;
  customerSatisfactionRating: number;
  efficiency: number;
}

export interface Task {
  id: string;
  vehicleId: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'completed';
  estimatedTime: number;
  actualTime?: number;
}

export interface ServiceRecord {
  id: string;
  serviceType: string;
  description: string;
  date: string;
  cost: number;
  status: string;

  // Make backend-only fields optional (or remove if not used)
  customerId?: string;
  vehicleId?: string;
  mechanicId?: string;
  parts?: Array<{
    name: string;
    cost: number;
  }>;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Part {
  id: string;
  name: string;
  partNumber: string;
  cost: number;
  quantity: number;
  supplier: string;
  status: 'ordered' | 'received' | 'installed';
}

export interface Appointment {
  id: string;
  customerId: string;
  vehicleId: string;
  scheduledDate: string;
  scheduledTime: string;
  serviceType: string;
  mechanicId?: string;
  serviceBay?: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  estimatedDuration: number;
  notes: string;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  type: 'internal' | 'customer' | 'system';
}

export interface Feedback {
  id: string;
  customerId: string;
  serviceRecordId: string;
  rating: number;
  comments: string;
  date: string;
  category: 'service-quality' | 'timeliness' | 'communication' | 'pricing' | 'overall';
  status: 'pending' | 'reviewed' | 'resolved';
}

export interface Report {
  id: string;
  title: string;
  type: 'financial' | 'performance' | 'customer' | 'inventory';
  dateRange: { start: string; end: string };
  data: unknown;
  generatedAt: string;
  generatedBy: string;
}