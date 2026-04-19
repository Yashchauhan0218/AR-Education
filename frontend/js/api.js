const API_URL = 'https://ar-education-backend.onrender.com/api';

//Function to get auth headers (for protected routes)
const getAuthHeaders = () => {
    const token = localStorage.getItem('ar_edu_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

//Main API call function
const apiCall = async (endpoint, method = 'GET', body = null) => {
    const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
    };

    const config = {
        method,
        headers
    };

    if (body) {
        config.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);

        // Handle non-JSON responses safely
        let data;
        try {
            data = await response.json();
        } catch {
            data = { message: 'Invalid JSON response from server' };
        }

        if (!response.ok) {
            throw new Error(data.message || 'API Error');
        }

        return data;

    } catch (error) {
        console.error('API Error:', error.message);
        throw error;
    }
};

// 👉 Make globally accessible
window.apiCall = apiCall;
window.API_URL = API_URL;
