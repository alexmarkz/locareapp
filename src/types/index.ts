export type Role = 'owner' | 'admin' | 'tenant';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  cpfCnpj: string;
  phone: string;
  role: Role;
  tenantId: string; // owner's ID = tenantId
  avatar?: string;
  createdAt: string;
}

export interface Property {
  id: string;
  tenantId: string;
  ownerId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  type: 'apartment' | 'house' | 'commercial' | 'land';
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  rentValue: number;
  status: 'available' | 'rented' | 'maintenance';
  description?: string;
  createdAt: string;
}

export interface Lease {
  id: string;
  tenantId: string; // owner tenantId
  propertyId: string;
  tenantUserId: string; // inquilino
  adminId: string;
  startDate: string;
  endDate: string;
  rentValue: number;
  depositValue: number;
  status: 'active' | 'terminated' | 'pending';
  contractUrl?: string;
  createdAt: string;
}

export type BillType = 'water' | 'electricity' | 'condo' | 'iptu' | 'gas' | 'internet' | 'other';
export type BillStatus = 'pending' | 'paid' | 'overdue';

export interface Bill {
  id: string;
  tenantId: string;
  leaseId: string;
  propertyId: string;
  type: BillType;
  description: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: BillStatus;
  proofUrl?: string;
  proofFileName?: string;
  month: string; // "2025-09"
  submittedBy?: string;
  createdAt: string;
}

export interface TenantRating {
  id: string;
  tenantUserId: string;
  ratedBy: string; // admin/owner userId
  ratedByName: string;
  propertyId: string;
  propertyName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  reason: string;
  comment: string;
  isPublic: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  tenantId: string;
  leaseId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  content: string;
  createdAt: string;
  readBy: string[];
}

export type InspectionType = 'entry' | 'exit';
export interface InspectionPhoto {
  id: string;
  url: string;
  description: string;
  room: string;
}

export interface Inspection {
  id: string;
  tenantId: string;
  leaseId: string;
  propertyId: string;
  type: InspectionType;
  date: string;
  conductedBy: string;
  conductedByName: string;
  generalCondition: 'excellent' | 'good' | 'regular' | 'poor';
  notes: string;
  damages: string;
  photos: InspectionPhoto[];
  status: 'pending' | 'completed';
  createdAt: string;
}

export type RepairStatus = 'open' | 'in_progress' | 'completed' | 'rejected';
export type RepairPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface RepairRequest {
  id: string;
  tenantId: string;
  leaseId: string;
  propertyId: string;
  requestedBy: string;
  requestedByName: string;
  title: string;
  description: string;
  priority: RepairPriority;
  status: RepairStatus;
  category: string;
  photos: string[];
  completionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  createdAt: string;
}
