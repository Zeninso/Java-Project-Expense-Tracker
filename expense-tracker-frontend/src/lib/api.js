
const API_BASE_URL = 'http://localhost:8080/api';

export async function testBackend() {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
            method: 'GET',
            credentials: 'include',
        });

        // A 401 response means the backend is reachable,
        // but the user may not be logged in.
        return response.status !== 500;
    } catch (error) {
        console.error('Backend connection failed:', error);
        return false;
    }
}

export { API_BASE_URL };
