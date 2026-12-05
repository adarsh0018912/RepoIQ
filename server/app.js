
const express = require("express");
const cors = require("cors");

const repositoryRoutes = require("./routers/repositoryRoutes");
const documentationRoutes = require("./routers/documentationRoutes");
const architectureRoutes = require("./routers/architectureRoutes");
const aiRoutes = require("./routers/aiRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Existing routes
app.use("/api/repositories", repositoryRoutes);
app.use("/api/documentation", documentationRoutes);
app.use("/api/architecture", architectureRoutes);

// AI routes
app.use("/api/ai", aiRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("RepoIQ Backend is running!");
});

module.exports = app;
