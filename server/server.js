
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

let dbConnectionPromise = null;

const startServer = async () => {
    try {
        if (!dbConnectionPromise) {
            dbConnectionPromise = connectDB().catch((error) => {
                dbConnectionPromise = null;
                throw error;
            });
        }

        await dbConnectionPromise;
        return app;
    } catch (error) {
        console.error("Server startup failed:", error.message);
        throw error;
    }
};

if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    startServer().then(() => {
        app.listen(PORT, () => {
            console.log(`RepoIQ server running on port ${PORT}`);
        });
    }).catch(() => {
        process.exit(1);
    });
}

module.exports = startServer;
