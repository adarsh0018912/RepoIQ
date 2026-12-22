
const { GoogleGenAI } = require("@google/genai");

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Generate general AI response
const generateGeminiResponse = async (prompt) => {
    if (!prompt || typeof prompt !== "string") {
        throw new Error("A valid prompt is required");
    }

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt
    });

    return response.text;
};

// Generate repository documentation
const generateRepositoryDocumentation = async (repository, files) => {
    if (!repository || !Array.isArray(files) || files.length === 0) {
        throw new Error("Repository information and source files are required");
    }

    const fileContext = files.map((file) => {
        return `
File: ${file.path}

Content:
${file.content}
`;
    }).join("\n\n");

    const prompt = `
You are an expert software engineer and technical documentation writer.

Analyze the following GitHub repository and generate comprehensive technical documentation.

REPOSITORY INFORMATION:
Name: ${repository.name}
Full Name: ${repository.fullName}
Description: ${repository.description || "Not provided"}
Primary Language: ${repository.language || "Not specified"}
Default Branch: ${repository.defaultBranch}

SOURCE CODE FILES:
${fileContext}

DOCUMENTATION REQUIREMENTS:

1. Start with a clear project overview.
2. Explain the main features.
3. Describe the technologies and frameworks used.
4. Explain the project architecture.
5. Describe the important folders and files.
6. Explain the major modules and their responsibilities.
7. Include installation and setup instructions based on the available files.
8. Explain how to run the project.
9. Mention environment variables only when supported by the provided source files. Never invent secret values.
10. Include API endpoints only when they can be identified from the source code.
11. Explain the important workflows.
12. Include relevant code examples where useful.

IMPORTANT:
- Generate accurate documentation based only on the provided repository information and source files.
- Do not invent features, dependencies, endpoints, or commands.
- If information is unavailable, clearly mention that.
- Use clean Markdown formatting.
- Return only the documentation content.
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt
    });

    return response.text;
};

// Generate repository-aware Codebase Q&A response
const generateCodebaseAnswer = async (
    repository,
    files,
    question,
    conversationHistory = []
) => {
    if (!repository || !Array.isArray(files) || files.length === 0) {
        throw new Error("Repository information and source files are required");
    }

    if (!question || typeof question !== "string" || !question.trim()) {
        throw new Error("A valid question is required");
    }

    if (!Array.isArray(conversationHistory)) {
        throw new Error("Conversation history must be an array");
    }

    const fileContext = files.map((file) => {
        return `
File: ${file.path}

Content:
${file.content}
`;
    }).join("\n\n");

    const historyContext = conversationHistory
        .filter((message) =>
            message &&
            ["user", "model"].includes(message.role) &&
            typeof message.content === "string"
        )
        .slice(-10)
        .map((message) => {
            return `${message.role === "user" ? "User" : "Assistant"}: ${message.content}`;
        })
        .join("\n\n");

    const prompt = `
You are RepoIQ Codebase AI, an expert software engineer.

Your task is to answer questions about the following GitHub repository using its actual source code.

REPOSITORY INFORMATION:
Name: ${repository.name}
Full Name: ${repository.fullName}
Description: ${repository.description || "Not provided"}
Primary Language: ${repository.language || "Not specified"}
Default Branch: ${repository.defaultBranch}

SOURCE CODE:
${fileContext}

PREVIOUS CONVERSATION:
${historyContext || "No previous conversation."}

CURRENT USER QUESTION:
${question}

INSTRUCTIONS:

1. Answer using the provided repository source code.
2. Explain code in a clear and understandable way.
3. When explaining a workflow, describe the relevant steps in order.
4. Reference actual file paths when discussing implementation details.
5. Do not invent files, functions, APIs, dependencies, or code behavior.
6. If the provided source code does not contain enough information, clearly say so.
7. Use previous conversation messages to understand follow-up questions.
8. If the user asks a general question unrelated to the repository, answer it appropriately.
9. Use Markdown formatting where helpful.
10. Do not claim to have inspected files that were not provided.

Return a helpful and technically accurate answer.
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt
    });

    return response.text;
};

module.exports = {
    generateGeminiResponse,
    generateRepositoryDocumentation,
    generateCodebaseAnswer
};
