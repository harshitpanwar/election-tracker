import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getMeta = () => api.get('/meta').then(r => r.data);
export const getStates = () => api.get('/states').then(r => r.data);
export const getState = (stateCode) => api.get(`/states/${stateCode}`).then(r => r.data);
export const getConstituencies = (stateCode, page = 1, limit = 20, filters = {}) =>
  api.get(`/states/${stateCode}/constituencies`, { params: { page, limit, ...filters } }).then(r => r.data);
