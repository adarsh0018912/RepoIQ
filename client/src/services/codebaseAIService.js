
const API_URL = "http://localhost:5000/api/ai";

// Ask a question about a repository
export const askRepositoryQuestion = async (
    repositoryId,
    question,
    history = []
) => {
    const response = await fetch(
        `${API_URL}/repository/${repositoryId}/ask`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question,
                history
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Failed to get an answer from Codebase AI"
        );
    }

    return result.data;
};
