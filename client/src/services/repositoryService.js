
const API_URL = "http://localhost:5000/api/repositories";

// Get all repositories
export const getRepositories = async () => {
    const response = await fetch(API_URL);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch repositories");
    }

    return result.data;
};

// Add a repository
export const addRepository = async (repoUrl) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ repoUrl })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to add repository");
    }

    return result.data;
};

// Delete a repository
export const deleteRepository = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to delete repository");
    }

    return result.data;
};
