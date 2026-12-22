
const githubService = require("./githubservice");

const {
    selectRelevantFiles,
    fetchSourceFiles
} = require("./aiDocumentationService");

const geminiService = require("./geminiService");

const generateCodebaseAnswer = async (
    repository,
    question,
    conversationHistory = []
) => {
    if (!repository) {
        throw new Error("Repository information is required");
    }

    if (!question || typeof question !== "string" || !question.trim()) {
        throw new Error("A valid question is required");
    }

    // 1. Fetch repository file tree
    const tree = await githubService.getFileTree(
        repository.owner,
        repository.name,
        repository.defaultBranch
    );

    // 2. Select relevant source files
    const selectedFiles = selectRelevantFiles(tree.files);

    if (selectedFiles.length === 0) {
        throw new Error("No eligible source files found in this repository");
    }

    // 3. Fetch selected source files
    const sourceFiles = await fetchSourceFiles(
        repository.owner,
        repository.name,
        repository.defaultBranch,
        selectedFiles
    );

    if (sourceFiles.length === 0) {
        throw new Error("Unable to retrieve repository source files");
    }

    // 4. Generate answer using repository context
    const answer = await geminiService.generateCodebaseAnswer(
        repository,
        sourceFiles,
        question,
        conversationHistory
    );

    return {
        answer,
        sources: sourceFiles.map((file) => ({
            path: file.path
        }))
    };
};

module.exports = {
    generateCodebaseAnswer
};
