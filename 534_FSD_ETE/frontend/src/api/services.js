import api from './client';

// Every backend endpoint used by the React app, grouped by resource
export const authApi = {
  login: (body) => api.post('/auth/login', body),
  register: (body) => api.post('/auth/register', body),
  me: () => api.get('/auth/me'),
  updateMe: (body) => api.put('/auth/me', body),
};

export const trackApi = {
  list: (params) => api.get('/tracks', { params }),
  meta: () => api.get('/tracks/meta'),
  get: (id) => api.get(`/tracks/${id}`),
  play: (id, context) => api.post(`/tracks/${id}/play`, context),
};

export const playlistApi = {
  list: (params) => api.get('/playlists', { params }),
  get: (id) => api.get(`/playlists/${id}`),
  create: (body) => api.post('/playlists', body),
  update: (id, body) => api.put(`/playlists/${id}`, body),
  patch: (id, body) => api.patch(`/playlists/${id}`, body),
  remove: (id) => api.delete(`/playlists/${id}`),
  addTrack: (id, trackId) => api.post(`/playlists/${id}/tracks`, { trackId }),
  removeTrack: (id, trackId) => api.delete(`/playlists/${id}/tracks/${trackId}`),
  bulk: (body) => api.patch('/playlists/bulk', body),
};

export const folderApi = {
  list: () => api.get('/folders'),
  get: (id, params) => api.get(`/folders/${id}`, { params }),
  create: (body) => api.post('/folders', body),
  update: (id, body) => api.put(`/folders/${id}`, body),
  remove: (id) => api.delete(`/folders/${id}`),
};

export const tagApi = {
  list: () => api.get('/tags'),
  create: (body) => api.post('/tags', body),
  update: (id, body) => api.put(`/tags/${id}`, body),
  remove: (id) => api.delete(`/tags/${id}`),
};

export const feedbackApi = {
  list: () => api.get('/feedback'),
  liked: () => api.get('/feedback/liked'),
  set: (trackId, type) => api.post('/feedback', { trackId, type }),
  remove: (trackId) => api.delete(`/feedback/${trackId}`),
};

export const recApi = {
  list: (params) => api.get('/recommendations', { params }),
};

export const analyticsApi = {
  overview: (params) => api.get('/analytics/overview', { params }),
};
