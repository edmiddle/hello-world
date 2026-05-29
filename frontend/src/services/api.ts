import axios, { AxiosInstance } from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  users: () => apiClient.get('/auth/users').then((r) => r.data),
};

export const organizationsApi = {
  getAll: () => apiClient.get('/organizations').then((r) => r.data),
  getOne: (id: string) => apiClient.get(`/organizations/${id}`).then((r) => r.data),
  create: (data: unknown) => apiClient.post('/organizations', data).then((r) => r.data),
  update: (id: string, data: unknown) => apiClient.put(`/organizations/${id}`, data).then((r) => r.data),
};

export const employeesApi = {
  getAll: (organizationId?: string) =>
    apiClient.get('/employees', { params: { organizationId } }).then((r) => r.data),
  getOne: (id: string) => apiClient.get(`/employees/${id}`).then((r) => r.data),
  getCritical: () => apiClient.get('/employees/critical').then((r) => r.data),
  create: (data: unknown) => apiClient.post('/employees', data).then((r) => r.data),
  update: (id: string, data: unknown) => apiClient.put(`/employees/${id}`, data).then((r) => r.data),
};

export const reviewCyclesApi = {
  getAll: (organizationId?: string) =>
    apiClient.get('/review-cycles', { params: { organizationId } }).then((r) => r.data),
  getOne: (id: string) => apiClient.get(`/review-cycles/${id}`).then((r) => r.data),
  create: (data: unknown) => apiClient.post('/review-cycles', data).then((r) => r.data),
  update: (id: string, data: unknown) => apiClient.put(`/review-cycles/${id}`, data).then((r) => r.data),
  transition: (id: string, status: string) =>
    apiClient.post(`/review-cycles/${id}/transition`, { status }).then((r) => r.data),
};

export const assessmentsApi = {
  getByCycle: (cycleId: string) =>
    apiClient.get('/assessments', { params: { cycleId } }).then((r) => r.data),
  getByReviewer: (reviewerId: string, cycleId?: string) =>
    apiClient.get('/assessments', { params: { reviewerId, cycleId } }).then((r) => r.data),
  getOne: (id: string) => apiClient.get(`/assessments/${id}`).then((r) => r.data),
  getNineBox: (cycleId: string) =>
    apiClient.get('/assessments/nine-box', { params: { cycleId } }).then((r) => r.data),
  create: (data: unknown) => apiClient.post('/assessments', data).then((r) => r.data),
  update: (id: string, data: unknown) => apiClient.put(`/assessments/${id}`, data).then((r) => r.data),
  submit: (id: string) => apiClient.post(`/assessments/${id}/submit`).then((r) => r.data),
  calibrate: (id: string, data: unknown) =>
    apiClient.post(`/assessments/${id}/calibrate`, data).then((r) => r.data),
  lock: (id: string) => apiClient.post(`/assessments/${id}/lock`).then((r) => r.data),
};

export const successionApi = {
  getAll: (organizationId?: string) =>
    apiClient.get('/succession-plans', { params: { organizationId } }).then((r) => r.data),
  getOne: (id: string) => apiClient.get(`/succession-plans/${id}`).then((r) => r.data),
  getBenchStrength: (organizationId?: string) =>
    apiClient.get('/succession-plans/bench-strength', { params: { organizationId } }).then((r) => r.data),
  create: (data: unknown) => apiClient.post('/succession-plans', data).then((r) => r.data),
  update: (id: string, data: unknown) =>
    apiClient.put(`/succession-plans/${id}`, data).then((r) => r.data),
};

export const dashboardsApi = {
  executive: (organizationId?: string) =>
    apiClient.get('/dashboards/executive', { params: { organizationId } }).then((r) => r.data),
  benchStrength: (organizationId?: string) =>
    apiClient.get('/dashboards/bench-strength', { params: { organizationId } }).then((r) => r.data),
};

export const notificationsApi = {
  getAll: () => apiClient.get('/notifications').then((r) => r.data),
  getUnreadCount: () => apiClient.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id: string) => apiClient.post(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => apiClient.post('/notifications/read-all').then((r) => r.data),
};

export const auditLogsApi = {
  getAll: (entityType?: string, limit?: number) =>
    apiClient.get('/audit-logs', { params: { entityType, limit } }).then((r) => r.data),
};
