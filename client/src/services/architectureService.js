const API_URL = "http://localhost:5000/api/architecture";

export const getArchitecture = async (repositoryId) => {
    const response = await fetch(`${API_URL}/${repositoryId}`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch architecture");
    }

    return result.data;
};