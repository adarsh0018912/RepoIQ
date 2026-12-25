const User = require("../models/User");
const crypto = require("crypto");
const authService = require("../services/authService");

const isText = (value) => typeof value === "string" && value.trim() !== "";

const sendError = (res, error) => {
    let status = error.statusCode || 500;
    let message = error.message;

    if (error.name === "ValidationError") status = 400;

    if (error.code === 11000) {
        status = 409;
        message = "An account with these details already exists";
    }

    if (status === 500) {
        console.error(error);
        message = "Something went wrong";
    }

    return res.status(status).json({ success: false, message });
};

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body || {};

        if (![username, email, password].every(isText)) {
            return res.status(400).json({
                success: false,
                message: "Username, email and password are required"
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must be 8 to 72 characters"
            });
        }

        const user = await authService.registerUser({ username, email, password });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });
    } catch (error) {
        return sendError(res, error);
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (![email, password].every(isText)) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const result = await authService.loginUser({ email, password });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error) {
        return sendError(res, error);
    }
};

// Start GitHub OAuth
const githubLogin = (req, res) => {
    try {
        const required = [
            "GITHUB_CLIENT_ID",
            "GITHUB_CLIENT_SECRET",
            "GITHUB_CALLBACK_URL"
        ];

        if (required.some((key) => !process.env[key])) {
            return res.status(500).json({
                success: false,
                message: "GitHub OAuth environment variables are missing"
            });
        }

        const state = crypto.randomBytes(32).toString("hex");

        res.cookie("github_oauth_state", state, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 10 * 60 * 1000,
            path: "/api/auth"
        });

        const params = new URLSearchParams({
            client_id: process.env.GITHUB_CLIENT_ID,
            redirect_uri: process.env.GITHUB_CALLBACK_URL,
            scope: "read:user user:email",
            state
        });

        return res.redirect(
            `https://github.com/login/oauth/authorize?${params.toString()}`
        );
    } catch (error) {
        return sendError(res, error);
    }
};

// Handle GitHub OAuth callback
const githubCallback = async (req, res) => {
    const frontendUrl = process.env.CLIENT_URL || "http://localhost:5173";

    try {
        const { code, state, error } = req.query;

        const savedState = req.cookies?.github_oauth_state;

        res.clearCookie("github_oauth_state", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth"
        });

        if (error) {
            return res.redirect(
                `${frontendUrl}/settings?auth=github_denied`
            );
        }

        if (!isText(code) || !isText(state) || !savedState) {
            return res.redirect(
                `${frontendUrl}/settings?auth=invalid_request`
            );
        }

        const expected = Buffer.from(savedState);
        const received = Buffer.from(state);

        if (
            expected.length !== received.length ||
            !crypto.timingSafeEqual(expected, received)
        ) {
            return res.redirect(
                `${frontendUrl}/settings?auth=invalid_state`
            );
        }

        const accessToken = await authService.exchangeGitHubCode(code);

        const profile = await authService.getGitHubProfile(accessToken);

        const email = await authService.getGitHubEmail(
            accessToken,
            profile
        );

        const result = await authService.loginWithGitHub({
            profile,
            email
        });

        // Temporary callback response. We'll move the JWT into an
        // HTTP-only cookie in the next security/configuration step.
    // Store JWT in a secure HTTP-only cookie
res.cookie("repoiq_token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
});

return res.redirect(
    `${frontendUrl}/settings?auth=github_success`
);
    } catch (error) {
        console.error("GitHub OAuth callback failed:", error.message);

        const status = error.statusCode || 500;
        const reason = status === 409
            ? "account_exists"
            : "github_failed";

        return res.redirect(
            `${frontendUrl}/settings?auth=${reason}`
        );
    }
};
// Get currently logged-in user
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password -__v");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                githubUsername: user.githubUsername || null,
                avatarUrl: user.avatarUrl || null,
                authProvider: user.authProvider
            }
        });
    } catch (error) {
        return sendError(res, error);
    }
};
const logout = (req, res) => {
    res.clearCookie("repoiq_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};
module.exports = {
    register,
    login,
    githubLogin,
    githubCallback,
    getMe,
    logout
};
