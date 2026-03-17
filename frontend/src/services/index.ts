import api from './api';
import type {
  ApiResponse, AuthResponse, LoginRequest, RegisterRequest,
  Doctor, PageResponse, Slot, Appointment, BookAppointmentRequest,
  RescheduleRequest, Review, CreateReviewRequest, DashboardAnalytics,
  Hospital, CreateDoctorRequest, UpdateDoctorRequest
} from '../types';

// ============================================
// Auth Service
// ============================================
export const authService = {
  login: async (data: LoginRequest) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    const authData = res.data.data;
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('user', JSON.stringify(authData));
    return authData;
  },

  register: async (data: RegisterRequest) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    const authData = res.data.data;
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('user', JSON.stringify(authData));
    return authData;
  },

  logout: async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: (): AuthResponse | null => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

// ============================================
// Doctor Service
// ============================================
export const doctorService = {
  search: async (params: {
    specialization?: string;
    city?: string;
    hospitalId?: number;
    name?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }) => {
    const res = await api.get<ApiResponse<PageResponse<Doctor>>>('/doctors', { params });
    return res.data.data;
  },

  getById: async (id: number) => {
    const res = await api.get<ApiResponse<Doctor>>(`/doctors/${id}`);
    return res.data.data;
  },

  getSlots: async (doctorId: number, date: string) => {
    const res = await api.get<ApiResponse<Slot[]>>(`/doctors/${doctorId}/slots`, {
      params: { date },
    });
    return res.data.data;
  },

  getReviews: async (doctorId: number, page = 0, size = 10) => {
    const res = await api.get<ApiResponse<PageResponse<Review>>>(`/doctors/${doctorId}/reviews`, {
      params: { page, size },
    });
    return res.data.data;
  },

  getSpecializations: async () => {
    const res = await api.get<ApiResponse<string[]>>('/doctors/specializations');
    return res.data.data;
  },

  // Doctor's own profile
  getMyProfile: async () => {
    const res = await api.get<ApiResponse<Doctor>>('/doctor/me');
    return res.data.data;
  },

  updateMyProfile: async (data: UpdateDoctorRequest) => {
    const res = await api.put<ApiResponse<Doctor>>('/doctor/me', data);
    return res.data.data;
  },
};

// ============================================
// Slot Service (Doctor)
// ============================================
export const slotService = {
  create: async (data: { date: string; startTime: string; endTime: string }) => {
    const res = await api.post<ApiResponse<Slot>>('/doctor/slots', data);
    return res.data.data;
  },

  createBatch: async (data: { date: string; startTime: string; endTime: string }[]) => {
    const res = await api.post<ApiResponse<Slot[]>>('/doctor/slots/batch', data);
    return res.data.data;
  },

  update: async (id: number, data: Partial<Slot>) => {
    const res = await api.put<ApiResponse<Slot>>(`/doctor/slots/${id}`, data);
    return res.data.data;
  },

  delete: async (id: number) => {
    await api.delete(`/doctor/slots/${id}`);
  },

  getMySlots: async (date: string) => {
    const res = await api.get<ApiResponse<Slot[]>>('/doctor/slots', { params: { date } });
    return res.data.data;
  },

  getMySlotsByRange: async (startDate: string, endDate: string) => {
    const res = await api.get<ApiResponse<Slot[]>>('/doctor/slots/range', {
      params: { startDate, endDate },
    });
    return res.data.data;
  },
};

// ============================================
// Appointment Service
// ============================================
export const appointmentService = {
  // Patient
  book: async (data: BookAppointmentRequest) => {
    const res = await api.post<ApiResponse<Appointment>>('/patients/appointments', data);
    return res.data.data;
  },

  getMyAppointments: async (params: { status?: string; page?: number; size?: number }) => {
    const res = await api.get<ApiResponse<PageResponse<Appointment>>>('/patients/me/appointments', { params });
    return res.data.data;
  },

  reschedule: async (id: number, data: RescheduleRequest) => {
    const res = await api.patch<ApiResponse<Appointment>>(`/patients/appointments/${id}/reschedule`, data);
    return res.data.data;
  },

  cancel: async (id: number, reason?: string) => {
    const res = await api.patch<ApiResponse<Appointment>>(
      `/patients/appointments/${id}/cancel`,
      {},
      { params: { reason } }
    );
    return res.data.data;
  },

  // Doctor
  getDoctorAppointments: async (params: { page?: number; size?: number }) => {
    const res = await api.get<ApiResponse<PageResponse<Appointment>>>('/doctor/me/appointments', { params });
    return res.data.data;
  },

  getTodayAppointments: async () => {
    const res = await api.get<ApiResponse<Appointment[]>>('/doctor/me/appointments/today');
    return res.data.data;
  },

  complete: async (id: number) => {
    const res = await api.patch<ApiResponse<Appointment>>(`/doctor/appointments/${id}/complete`);
    return res.data.data;
  },

  getTotalPatients: async () => {
    const res = await api.get<ApiResponse<number>>('/doctor/me/patients/count');
    return res.data.data;
  },
};

// ============================================
// Review Service
// ============================================
export const reviewService = {
  create: async (doctorId: number, data: CreateReviewRequest) => {
    const res = await api.post<ApiResponse<Review>>(`/patients/reviews/${doctorId}`, data);
    return res.data.data;
  },
};

// ============================================
// Admin Service
// ============================================
export const adminService = {
  getAnalytics: async () => {
    const res = await api.get<ApiResponse<DashboardAnalytics>>('/admin/analytics');
    return res.data.data;
  },

  getDoctors: async (page = 0, size = 10) => {
    const res = await api.get<ApiResponse<PageResponse<Doctor>>>('/admin/doctors', {
      params: { page, size },
    });
    return res.data.data;
  },

  createDoctor: async (data: CreateDoctorRequest) => {
    const res = await api.post<ApiResponse<Doctor>>('/admin/doctors', data);
    return res.data.data;
  },

  updateDoctor: async (id: number, data: UpdateDoctorRequest) => {
    const res = await api.put<ApiResponse<Doctor>>(`/admin/doctors/${id}`, data);
    return res.data.data;
  },

  deleteDoctor: async (id: number) => {
    await api.delete(`/admin/doctors/${id}`);
  },

  getHospitals: async () => {
    const res = await api.get<ApiResponse<Hospital[]>>('/admin/hospitals');
    return res.data.data;
  },

  createHospital: async (data: Partial<Hospital>) => {
    const res = await api.post<ApiResponse<Hospital>>('/admin/hospitals', data);
    return res.data.data;
  },
};

// ============================================
// Hospital Service (Public)
// ============================================
export const hospitalService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Hospital[]>>('/hospitals');
    return res.data.data;
  },

  getById: async (id: number) => {
    const res = await api.get<ApiResponse<Hospital>>(`/hospitals/${id}`);
    return res.data.data;
  },

  getCities: async () => {
    const res = await api.get<ApiResponse<string[]>>('/hospitals/cities');
    return res.data.data;
  },
};
