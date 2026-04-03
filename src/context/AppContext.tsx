import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  User, Property, Lease, Bill, TenantRating,
  ChatMessage, Inspection, RepairRequest, Notification
} from '../types';
import {
  initialUsers, initialProperties, initialLeases, initialBills,
  initialRatings, initialMessages, initialInspections, initialRepairs,
  initialNotifications,
} from '../data/seed';

interface AppState {
  currentUser: User | null;
  users: User[];
  properties: Property[];
  leases: Lease[];
  bills: Bill[];
  ratings: TenantRating[];
  messages: ChatMessage[];
  inspections: Inspection[];
  repairs: RepairRequest[];
  notifications: Notification[];
}

interface AppContextValue extends AppState {
  login: (email: string, password: string) => User | null;
  logout: () => void;
  register: (data: Omit<User, 'id' | 'createdAt'>) => User;

  // Properties
  addProperty: (p: Omit<Property, 'id' | 'createdAt'>) => Property;
  updateProperty: (id: string, data: Partial<Property>) => void;

  // Leases
  addLease: (l: Omit<Lease, 'id' | 'createdAt'>) => Lease;
  updateLease: (id: string, data: Partial<Lease>) => void;

  // Bills
  addBill: (b: Omit<Bill, 'id' | 'createdAt'>) => Bill;
  updateBill: (id: string, data: Partial<Bill>) => void;

  // Ratings
  addRating: (r: Omit<TenantRating, 'id' | 'createdAt'>) => TenantRating;

  // Messages
  addMessage: (m: Omit<ChatMessage, 'id' | 'createdAt' | 'readBy'>) => ChatMessage;
  markMessagesRead: (leaseId: string, userId: string) => void;

  // Inspections
  addInspection: (i: Omit<Inspection, 'id' | 'createdAt'>) => Inspection;
  updateInspection: (id: string, data: Partial<Inspection>) => void;

  // Repairs
  addRepair: (r: Omit<RepairRequest, 'id' | 'createdAt' | 'updatedAt'>) => RepairRequest;
  updateRepair: (id: string, data: Partial<RepairRequest>) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => void;

  // Users (for admin management)
  addUser: (u: Omit<User, 'id' | 'createdAt'>) => User;

  // Helpers
  getUserById: (id: string) => User | undefined;
  getPropertyById: (id: string) => Property | undefined;
  getLeaseById: (id: string) => Lease | undefined;
  getTenantRatingAvg: (tenantUserId: string) => number;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    users: initialUsers,
    properties: initialProperties,
    leases: initialLeases,
    bills: initialBills,
    ratings: initialRatings,
    messages: initialMessages,
    inspections: initialInspections,
    repairs: initialRepairs,
    notifications: initialNotifications,
  });

  const login = useCallback((email: string, password: string): User | null => {
    const user = state.users.find(u => u.email === email && u.password === password);
    if (user) {
      setState(s => ({ ...s, currentUser: user }));
    }
    return user || null;
  }, [state.users]);

  const logout = useCallback(() => {
    setState(s => ({ ...s, currentUser: null }));
  }, []);

  const register = useCallback((data: Omit<User, 'id' | 'createdAt'>): User => {
    const user: User = { ...data, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, users: [...s.users, user], currentUser: user }));
    return user;
  }, []);

  const addProperty = useCallback((p: Omit<Property, 'id' | 'createdAt'>): Property => {
    const prop: Property = { ...p, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, properties: [...s.properties, prop] }));
    return prop;
  }, []);

  const updateProperty = useCallback((id: string, data: Partial<Property>) => {
    setState(s => ({ ...s, properties: s.properties.map(p => p.id === id ? { ...p, ...data } : p) }));
  }, []);

  const addLease = useCallback((l: Omit<Lease, 'id' | 'createdAt'>): Lease => {
    const lease: Lease = { ...l, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({
      ...s,
      leases: [...s.leases, lease],
      properties: s.properties.map(p => p.id === l.propertyId ? { ...p, status: 'rented' } : p),
    }));
    return lease;
  }, []);

  const updateLease = useCallback((id: string, data: Partial<Lease>) => {
    setState(s => ({ ...s, leases: s.leases.map(l => l.id === id ? { ...l, ...data } : l) }));
  }, []);

  const addBill = useCallback((b: Omit<Bill, 'id' | 'createdAt'>): Bill => {
    const bill: Bill = { ...b, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, bills: [...s.bills, bill] }));
    return bill;
  }, []);

  const updateBill = useCallback((id: string, data: Partial<Bill>) => {
    setState(s => ({ ...s, bills: s.bills.map(b => b.id === id ? { ...b, ...data } : b) }));
  }, []);

  const addRating = useCallback((r: Omit<TenantRating, 'id' | 'createdAt'>): TenantRating => {
    const rating: TenantRating = { ...r, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, ratings: [...s.ratings, rating] }));
    return rating;
  }, []);

  const addMessage = useCallback((m: Omit<ChatMessage, 'id' | 'createdAt' | 'readBy'>): ChatMessage => {
    const msg: ChatMessage = { ...m, id: uid(), createdAt: new Date().toISOString(), readBy: [m.senderId] };
    setState(s => ({ ...s, messages: [...s.messages, msg] }));
    return msg;
  }, []);

  const markMessagesRead = useCallback((leaseId: string, userId: string) => {
    setState(s => ({
      ...s,
      messages: s.messages.map(m =>
        m.leaseId === leaseId && !m.readBy.includes(userId)
          ? { ...m, readBy: [...m.readBy, userId] }
          : m
      ),
    }));
  }, []);

  const addInspection = useCallback((i: Omit<Inspection, 'id' | 'createdAt'>): Inspection => {
    const insp: Inspection = { ...i, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, inspections: [...s.inspections, insp] }));
    return insp;
  }, []);

  const updateInspection = useCallback((id: string, data: Partial<Inspection>) => {
    setState(s => ({ ...s, inspections: s.inspections.map(i => i.id === id ? { ...i, ...data } : i) }));
  }, []);

  const addRepair = useCallback((r: Omit<RepairRequest, 'id' | 'createdAt' | 'updatedAt'>): RepairRequest => {
    const now = new Date().toISOString();
    const repair: RepairRequest = { ...r, id: uid(), createdAt: now, updatedAt: now };
    setState(s => ({ ...s, repairs: [...s.repairs, repair] }));
    return repair;
  }, []);

  const updateRepair = useCallback((id: string, data: Partial<RepairRequest>) => {
    setState(s => ({
      ...s,
      repairs: s.repairs.map(r => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState(s => ({
      ...s,
      notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n),
    }));
  }, []);

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'createdAt'>) => {
    const notif: Notification = { ...n, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, notifications: [...s.notifications, notif] }));
  }, []);

  const addUser = useCallback((u: Omit<User, 'id' | 'createdAt'>): User => {
    const user: User = { ...u, id: uid(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, users: [...s.users, user] }));
    return user;
  }, []);

  const getUserById = useCallback((id: string) => state.users.find(u => u.id === id), [state.users]);
  const getPropertyById = useCallback((id: string) => state.properties.find(p => p.id === id), [state.properties]);
  const getLeaseById = useCallback((id: string) => state.leases.find(l => l.id === id), [state.leases]);

  const getTenantRatingAvg = useCallback((tenantUserId: string) => {
    const r = state.ratings.filter(r => r.tenantUserId === tenantUserId);
    if (!r.length) return 0;
    return r.reduce((acc, r) => acc + r.rating, 0) / r.length;
  }, [state.ratings]);

  const value: AppContextValue = {
    ...state,
    login, logout, register,
    addProperty, updateProperty,
    addLease, updateLease,
    addBill, updateBill,
    addRating,
    addMessage, markMessagesRead,
    addInspection, updateInspection,
    addRepair, updateRepair,
    markNotificationRead, addNotification,
    addUser,
    getUserById, getPropertyById, getLeaseById, getTenantRatingAvg,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
