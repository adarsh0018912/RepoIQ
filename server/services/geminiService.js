
const { GoogleGenAI } = require("@google/genai");

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Generate AI response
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

module.exports = {
    generateGeminiResponse
};
