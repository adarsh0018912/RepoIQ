
const repositoryService = require("../services/repositoryService");
const changeIntelligenceService = require("../services/changeIntelligenceService");

const getRepositoryChanges = async (req, res) => {
    try {
        const { id } = req.params;

        const repository = await repositoryService.getRepositoryById(id);

        const result = await changeIntelligenceService.getRepositoryChanges(
            repository
        );

        return res.status(200).json({
            success: true,
            message: "Repository changes fetched successfully",
            data: result
        });
    } catch (error) {
        console.error("Change Intelligence Error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch repository changes"
        });
    }
};

module.exports = {
    getRepositoryChanges
};
