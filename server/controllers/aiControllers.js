
const { generateGeminiResponse } = require("../services/geminiService");

const repositoryService = require("../services/repositoryService");

const {
    generateCodebaseAnswer
} = require("../services/codebaseQAService");

// Existing Gemini test controller
const testGemini = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: "A valid prompt is required"
            });
        }

        const response = await generateGeminiResponse(prompt);

        return res.status(200).json({
            success: true,
            message: "Gemini response generated successfully",
            data: { response }
        });

    } catch (error) {
        console.error("Gemini API Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate Gemini response",
            error: error.message
        });
    }
};

// Repository Codebase Q&A controller
const askRepositoryQuestion = async (req, res) => {
    try {
        const { question, history = [] } = req.body;
        const { id } = req.params;

        // Validate question
        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid question is required"
            });
        }

        // Validate conversation history
        if (!Array.isArray(history)) {
            return res.status(400).json({
                success: false,
                message: "Conversation history must be an array"
            });
        }

        // Fetch repository from MongoDB
        const repository = await repositoryService.getRepositoryById(id);

        // Generate repository-aware answer
        const result = await generateCodebaseAnswer(
            repository,
            question.trim(),
            history
        );

        return res.status(200).json({
            success: true,
            message: "Codebase answer generated successfully",
            data: result
        });

    } catch (error) {
        console.error("Codebase Q&A Error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to answer repository question"
        });
    }
};

module.exports = {
    testGemini,
    askRepositoryQuestion
};
