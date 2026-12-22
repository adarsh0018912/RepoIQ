
const API_URL = "http://localhost:5000/api/documentation";

// Get all documentation
export const getDocuments = async (repositoryId) => {
    const response = await fetch(`${API_URL}/${repositoryId}`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch documents");
    }

    return result.data;
};

// Get one document
export const getDocument = async (repositoryId, documentId) => {
    const response = await fetch(
        `${API_URL}/${repositoryId}/${documentId}`
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch document");
    }

    return result.data;
};

// Create documentation
export const createDocument = async (repositoryId, documentData) => {
    const response = await fetch(`${API_URL}/${repositoryId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(documentData)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to create document");
    }

    return result.data;
};

// Update documentation
export const updateDocument = async (
    repositoryId,
    documentId,
    documentData
) => {
    const response = await fetch(
        `${API_URL}/${repositoryId}/${documentId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(documentData)
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update document");
    }

    return result.data;
};

// Delete documentation
export const deleteDocument = async (repositoryId, documentId) => {
    const response = await fetch(
        `${API_URL}/${repositoryId}/${documentId}`,
        {
            method: "DELETE"
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to delete document");
    }

    return result.data;
};

// Generate documentation using AI
export const generateAIDocumentation = async (repositoryId) => {
    const response = await fetch(
        `${API_URL}/${repositoryId}/generate`,
        {
            method: "POST"
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Failed to generate AI documentation"
        );
    }

    return result.data;
};
