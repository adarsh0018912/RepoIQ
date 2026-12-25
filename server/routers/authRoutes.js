
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    githubLogin,
    githubCallback,
    getMe,logout
} = require("../controllers/authController");

const protect = require("../middlewares/authMiddleware");

router.post("/register", register);
router.post("/login", login);

router.get("/github", githubLogin);
router.get("/github/callback", githubCallback);

// Get logged-in user's profile
router.get("/me", protect, getMe);

module.exports = router;