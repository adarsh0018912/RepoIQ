
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const repositoryRoutes = require("./routers/repositoryRoutes");
const documentationRoutes = require("./routers/documentationRoutes");
const architectureRoutes = require("./routers/architectureRoutes");
const aiRoutes = require("./routers/aiRoutes");
const authRoutes = require("./routers/authRoutes");
const changeIntelligenceRoutes = require("./routers/changeIntelligenceRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Existing routes
app.use("/api/repositories", repositoryRoutes);
app.use("/api/documentation", documentationRoutes);
app.use("/api/architecture", architectureRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/change-intelligence/test", (req, res) => {
    res.json({
        success: true,
        message: "Change Intelligence route is working"
    });
});

app.use("/api/change-intelligence", changeIntelligenceRoutes);

app.get("/", (req, res) => {
    res.send("RepoIQ Backend is running!");
});

module.exports = app;
