const API_URL = '/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('ar_edu_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const apiCall = async (endpoint, method = 'GET', body = null) => {
    const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
    };
    const config = { method, headers };
    if (body) config.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'API Error');
        }
        return data;
    } catch (error) {
        throw error;
    }
};

window.apiCall = apiCall;
window.API_URL = API_URL;
