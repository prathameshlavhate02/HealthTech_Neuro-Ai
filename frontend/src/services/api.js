const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
  if (response.ok) {
    return response.json();
  }
  const errorData = await response.json().catch(() => ({}));
  const errorMessage = errorData.message || response.statusText || 'API request failed';
  throw new Error(errorMessage);
};

export const api = {
  // Auth endpoints
  login: async (credentials) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return handleResponse(res);
  },

  register: async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return handleResponse(res);
  },

  registerDoctor: async (doctorData) => {
    const res = await fetch(`${API_URL}/auth/doctor/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doctorData)
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  // Symptom Checker endpoints
  checkSymptoms: async (symptomData) => {
    const res = await fetch(`${API_URL}/symptom/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(symptomData)
    });
    return handleResponse(res);
  },

  // Doctor endpoints
  getDoctors: async (specialization = '') => {
    const query = specialization ? `?specialization=${encodeURIComponent(specialization)}` : '';
    const res = await fetch(`${API_URL}/doctors${query}`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  getDoctorById: async (id) => {
    const res = await fetch(`${API_URL}/doctors/${id}`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  // Appointment endpoints
  bookAppointment: async (appointmentData) => {
    const res = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(appointmentData)
    });
    return handleResponse(res);
  },

  getAppointments: async () => {
    const res = await fetch(`${API_URL}/appointments`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  updateAppointmentStatus: async (id, status) => {
    const res = await fetch(`${API_URL}/appointments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  // Report endpoints
  getMyReports: async () => {
    const res = await fetch(`${API_URL}/reports`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  getReportById: async (id) => {
    const res = await fetch(`${API_URL}/reports/${id}`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  getPatientHistory: async (patientId) => {
    const res = await fetch(`${API_URL}/reports/history/${patientId}`, {
      method: 'GET',
      headers: { ...getAuthHeaders() }
    });
    return handleResponse(res);
  },

  updatePatientHistory: async (patientId, historyData) => {
    const res = await fetch(`${API_URL}/reports/history/${patientId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(historyData)
    });
    return handleResponse(res);
  },

  getPDFDownloadUrl: (id) => {
    const token = localStorage.getItem('token');
    return `${API_URL}/reports/${id}/pdf?token=${encodeURIComponent(token)}`;
  }
};
export default api;
