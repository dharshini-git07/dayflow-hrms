const API_BASE_URL = '/api';

/**
 * Base fetch wrapper with automatic JWT Bearer token attachment
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('dayflow_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  // Parse JSON body
  let data;
  try {
    data = await response.json();
  } catch (err) {
    data = { success: false, error: { message: 'Failed to parse response' } };
  }

  if (!response.ok) {
    const errorMessage = data?.error?.message || data?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// API Service Modules
export const api = {
  // Auth
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getMe: () => request('/auth/me')
  },

  // Employees
  employees: {
    getSelf: () => request('/employees/me'),
    updateSelf: (data) => request('/employees/me', { method: 'PUT', body: JSON.stringify(data) }),
    getAll: () => request('/employees'),
    getById: (id) => request(`/employees/${id}`),
    create: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
    updateByHR: (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    updatePayrollByHR: (id, data) => request(`/employees/${id}/payroll`, { method: 'PUT', body: JSON.stringify(data) })
  },

  // Attendance
  attendance: {
    checkIn: () => request('/attendance/check-in', { method: 'POST' }),
    checkOut: () => request('/attendance/check-out', { method: 'POST' }),
    getToday: () => request('/attendance/today'),
    getMyHistory: (page = 1, limit = 10) => request(`/attendance/my-history?page=${page}&limit=${limit}`),
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/attendance${query ? `?${query}` : ''}`);
    }
  },

  // Leaves
  leaves: {
    apply: (leaveData) => request('/leaves', { method: 'POST', body: JSON.stringify(leaveData) }),
    getMyLeaves: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/leaves/my${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/leaves/${id}`),
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/leaves${query ? `?${query}` : ''}`);
    },
    approve: (id) => request(`/leaves/${id}/approve`, { method: 'POST' }),
    reject: (id, rejectionReason) => request(`/leaves/${id}/reject`, { method: 'POST', body: JSON.stringify({ rejectionReason }) })
  },

  // Anomalies
  anomalies: {
    detect: () => request('/anomalies/detect', { method: 'POST' }),
    getSummary: () => request('/anomalies/summary'),
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/anomalies${query ? `?${query}` : ''}`);
    },
    resolve: (id) => request(`/anomalies/${id}/resolve`, { method: 'POST' })
  },

  // AI Assistant
  ai: {
    chat: (message) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) })
  }
};

export default api;
