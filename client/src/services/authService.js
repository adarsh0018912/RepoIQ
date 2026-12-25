
const API_URL = "http://localhost:5000/api/auth";

// Get currently logged-in user
export const getCurrentUser = async () => {
    const response = await fetch(`${API_URL}/me`, {
        credentials: "include"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch user");
    }

    return result.data;
};

// Start GitHub OAuth
export const loginWithGitHub = () => {
    window.location.href = `${API_URL}/github`;
};

// Logout
export const logoutUser = async () => {
    const response = await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Logout failed");
    }

    return result;
};
