
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

const formatUser = (user) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    githubUsername: user.githubUsername || null,
    avatarUrl: user.avatarUrl || null,
    authProvider: user.authProvider
});

// Existing registration
const registerUser = async ({ username, email, password }) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error("Email is already registered");
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        username,
        email,
        password: hashedPassword,
        authProvider: "local"
    });

    return {
        id: user._id,
        username: user.username,
        email: user.email
    };
};

// Existing login
const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.password) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    return {
        token: generateToken(user),
        user: formatUser(user)
    };
};

// Exchange GitHub authorization code for access token
const exchangeGitHubCode = async (code) => {
    const response = await fetch(
        "https://github.com/login/oauth/access_token",
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: process.env.GITHUB_CALLBACK_URL
            })
        }
    );

    const data = await response.json();

    if (!response.ok || data.error || !data.access_token) {
        const error = new Error("GitHub authorization failed");
        error.statusCode = 401;
        throw error;
    }

    return data.access_token;
};

// Get GitHub profile
const getGitHubProfile = async (accessToken) => {
    const response = await fetch("https://api.github.com/user", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }
    });

    if (!response.ok) {
        const error = new Error("Unable to fetch GitHub profile");
        error.statusCode = 401;
        throw error;
    }

    return response.json();
};

// Get a verified primary GitHub email
const getGitHubEmail = async (accessToken, profile) => {
    const response = await fetch("https://api.github.com/user/emails", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }
    });

    if (!response.ok) {
        const error = new Error("Unable to fetch GitHub email");
        error.statusCode = 401;
        throw error;
    }

    const emails = await response.json();

    const primaryEmail = emails.find(
        (item) => item.primary && item.verified
    );

    const verifiedEmail =
        primaryEmail?.email ||
        (profile.email && emails.find(
            (item) => item.email === profile.email && item.verified
        )?.email);

    if (!verifiedEmail) {
        const error = new Error(
            "Your GitHub account needs a verified email address"
        );
        error.statusCode = 400;
        throw error;
    }

    return verifiedEmail.toLowerCase();
};

// Find or create a RepoIQ user using GitHub identity
const loginWithGitHub = async ({ profile, email }) => {
    const githubId = String(profile.id);

    let user = await User.findOne({ githubId });

    if (user) {
        user.githubUsername = profile.login;
        user.avatarUrl = profile.avatar_url;
        await user.save();
    } else {
        const existingEmailUser = await User.findOne({ email });

        if (existingEmailUser) {
            const error = new Error(
                "An account with this email already exists. Log in with your existing method first."
            );
            error.statusCode = 409;
            throw error;
        }

        let username = profile.login || `github_${githubId}`;

        if (username.length < 3) {
            username = `gh_${username}`;
        }

        username = username.slice(0, 30);

        user = await User.create({
            username,
            email,
            githubId,
            githubUsername: profile.login,
            avatarUrl: profile.avatar_url,
            authProvider: "github"
        });
    }

    return {
        token: generateToken(user),
        user: formatUser(user)
    };
};

module.exports = {
    registerUser,
    loginUser,
    exchangeGitHubCode,
    getGitHubProfile,
    getGitHubEmail,
    loginWithGitHub
};
