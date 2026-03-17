// ============================================
// Core Types for MyDoctor Platform
// ============================================

export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export type AppointmentStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'RESCHEDULED';

// --- API Response ---
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

// --- Auth ---
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
}

export interface AuthResponse {
  id: number;
  name: string;
  email: string;
  role: Role;
  accessToken: string;
  message: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  profileImage?: string;
  isActive?: boolean;
}

// --- Doctor ---
export interface Doctor {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone?: string;
  profileImage?: string;
  specialization: string;
  experience: number;
  bio?: string;
  rating: number;
  totalRatings: number;
  consultationFee: number;
  hospital?: Hospital;
}

export interface CreateDoctorRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  specialization: string;
  experience?: number;
  hospitalId?: number;
  bio?: string;
  consultationFee?: number;
}

export interface UpdateDoctorRequest {
  name?: string;
  phone?: string;
  specialization?: string;
  experience?: number;
  hospitalId?: number;
  bio?: string;
  consultationFee?: number;
}

// --- Hospital ---
export interface Hospital {
  id: number;
  name: string;
  address?: string;
  city: string;
  contactNumber?: string;
  description?: string;
  imageUrl?: string;
}

// --- Slot ---
export interface Slot {
  id: number;
  doctorId: number;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export interface CreateSlotRequest {
  date: string;
  startTime: string;
  endTime: string;
}

// --- Appointment ---
export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  specialization: string;
  hospitalName?: string;
  slotId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface BookAppointmentRequest {
  doctorId: number;
  slotId: number;
  notes?: string;
}

export interface RescheduleRequest {
  newSlotId: number;
}

// --- Review ---
export interface Review {
  id: number;
  doctorId: number;
  patientId: number;
  patientName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface CreateReviewRequest {
  rating: number;
  comment?: string;
}

// --- Analytics ---
export interface DashboardAnalytics {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  todayAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  bookedAppointments: number;
}
