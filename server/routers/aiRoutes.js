
const express = require("express");
const router = express.Router();

const {
    testGemini,
    askRepositoryQuestion
} = require("../controllers/aiControllers");

// Existing Gemini test route
router.post("/test", testGemini);

// Repository Codebase Q&A route
router.post("/repository/:id/ask", askRepositoryQuestion);

module.exports = router;
