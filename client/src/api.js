const API_BASE = import.meta.env.VITE_API_URL;

export const apiFetch = async (endpoint, options = {}) => {
  return fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
};