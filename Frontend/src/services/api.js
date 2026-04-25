import axios from 'axios';

const API_URL = 'http://localhost:8800/api/auth';

// Create axios instance
const api = axios.create({
    baseURL: 'http://localhost:8800/api',
});

// Add request interceptor
api.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const login = async (email, password) => {
    try {
        const res = await api.post('/auth/login', { email, password });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const register = async (userData) => {
    try {
        const res = await api.post('/auth/register', userData);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export default api;
