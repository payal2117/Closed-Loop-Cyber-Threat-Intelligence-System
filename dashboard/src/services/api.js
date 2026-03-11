import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStats = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.error("Error fetching stats:", error);
    return null;
  }
};

export const getTelemetry = async (queryPayload) => {
  try {
    const response = await api.post('/telemetry', queryPayload);
    return response.data;
  } catch (error) {
    console.error("Error fetching OpenSearch telemetry:", error);
    return null;
  }
};
