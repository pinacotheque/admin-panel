import api from './axios';

export const configApi = {
    getConfigs: () => api.get('api/configs'),
    createConfig: (data) => api.post('api/configs', data),
    updateConfig: (id, updatedData, lastUpdated) => api.put(`api/configs/${id}`, { updatedData, lastUpdated }),
    deleteConfig: (id) => api.delete(`api/configs/${id}`),
    suggestCountryValues: (data) => api.post('api/configs/ai-suggest', data),
}

