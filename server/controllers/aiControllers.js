
const { generateGeminiResponse } = require("../services/geminiService");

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

module.exports = { testGemini };
