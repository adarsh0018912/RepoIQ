
const githubService = require("./githubservice");
const geminiService = require("./geminiService");
const documentationService = require("./documentationService");

// Maximum files sent to Gemini
const MAX_FILES = 15;

// Maximum size of an individual file (50 KB)
const MAX_FILE_SIZE = 50 * 1024;

// Maximum total source content (150 KB)
const MAX_TOTAL_SIZE = 150 * 1024;

// Directories that should never be analyzed
const EXCLUDED_DIRECTORIES = [
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    "vendor",
    ".next",
    ".vercel"
];

// Files that should never be analyzed
const EXCLUDED_FILES = [
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "bun.lockb",
    ".env",
    ".npmrc",
    ".pypirc"
];

// Extensions suitable for source-code analysis
const ALLOWED_EXTENSIONS = [
    ".js", ".jsx", ".ts", ".tsx",
    ".py", ".java", ".go", ".rb",
    ".php", ".cs", ".cpp", ".c", ".h",
    ".html", ".css", ".scss",
    ".json", ".md", ".yml", ".yaml",
    ".toml", ".xml", ".sh", ".sql",
    ".prisma", ".vue", ".svelte",
    ".dart", ".kt", ".rs"
];

// Check whether a file is safe to analyze
const isEligibleFile = (file) => {
    const fileName = file.path.split("/").pop().toLowerCase();

    const directoryParts = file.path
        .split("/")
        .slice(0, -1)
        .map((part) => part.toLowerCase());

    if (file.type !== "blob") {
        return false;
    }

    if (directoryParts.some((part) =>
        EXCLUDED_DIRECTORIES.includes(part)
    )) {
        return false;
    }

    if (EXCLUDED_FILES.includes(fileName)) {
        return false;
    }

    if (
        fileName.startsWith(".env") ||
        fileName.includes("secret") ||
        fileName.includes("credential") ||
        fileName.includes("id_rsa") ||
        /\.(pem|key|p12|pfx)$/i.test(fileName)
    ) {
        return false;
    }

    if (file.size > MAX_FILE_SIZE || file.size <= 0) {
        return false;
    }

    const extension = fileName.includes(".")
        ? "." + fileName.split(".").pop()
        : "";

    return ALLOWED_EXTENSIONS.includes(extension);
};

// Prioritize important project files
const getFilePriority = (filePath) => {
    const fileName = filePath.split("/").pop().toLowerCase();

    if (
        fileName === "readme.md" ||
        fileName === "readme"
    ) {
        return 100;
    }

    if (fileName === "package.json") {
        return 90;
    }

    if (
        fileName === "tsconfig.json" ||
        fileName === "vite.config.js" ||
        fileName === "vite.config.ts" ||
        fileName === "next.config.js" ||
        fileName === "next.config.ts"
    ) {
        return 80;
    }

    if (
        fileName === "app.js" ||
        fileName === "server.js" ||
        fileName === "index.js" ||
        fileName === "main.js" ||
        fileName === "main.ts" ||
        fileName === "index.ts"
    ) {
        return 70;
    }

    return 50;
};

// Select relevant files from repository tree
const selectRelevantFiles = (files) => {
    return files
        .filter(isEligibleFile)
        .sort((a, b) => {
            return getFilePriority(b.path) -
                getFilePriority(a.path);
        })
        .slice(0, MAX_FILES);
};

// Fetch selected source files
const fetchSourceFiles = async (
    owner,
    repo,
    branch,
    selectedFiles
) => {
    const sourceFiles = [];
    let totalSize = 0;

    for (const file of selectedFiles) {
        if (totalSize + file.size > MAX_TOTAL_SIZE) {
            continue;
        }

        try {
            const result = await githubService.getFileContent(
                owner,
                repo,
                file.path,
                branch
            );

            if (!result.content) {
                continue;
            }

            const actualSize = Buffer.byteLength(
                result.content,
                "utf8"
            );

            if (totalSize + actualSize > MAX_TOTAL_SIZE) {
                continue;
            }

            sourceFiles.push({
                path: result.path,
                content: result.content
            });

            totalSize += actualSize;

        } catch (error) {
            // Skip files that cannot be fetched
            continue;
        }
    }

    return sourceFiles;
};

// Generate and save repository documentation
const generateAndSaveDocumentation = async (repository) => {
    if (!repository) {
        const error = new Error("Repository is required");
        error.statusCode = 400;
        throw error;
    }

    const {
        owner,
        name,
        fullName,
        defaultBranch,
        description,
        language
    } = repository;

    // Fetch repository file tree
    const tree = await githubService.getFileTree(
        owner,
        name,
        defaultBranch
    );

    const selectedFiles = selectRelevantFiles(tree.files);

    if (selectedFiles.length === 0) {
        const error = new Error(
            "No suitable source files found in this repository"
        );
        error.statusCode = 422;
        throw error;
    }

    // Fetch source code
    const sourceFiles = await fetchSourceFiles(
        owner,
        name,
        defaultBranch,
        selectedFiles
    );

    if (sourceFiles.length === 0) {
        const error = new Error(
            "Unable to fetch repository source files"
        );
        error.statusCode = 422;
        throw error;
    }

    // Fetch latest commit information
    let sourceCommit = null;

    try {
        const commits = await githubService.getCommits(
            owner,
            name
        );

        sourceCommit = commits[0]?.sha || null;

    } catch (error) {
        // Documentation can still be generated without commit metadata
    }

    // Prepare repository information for Gemini
    const repositoryInfo = {
        name,
        fullName,
        description,
        language,
        defaultBranch
    };

    // Generate documentation using Gemini
    const generatedContent =
        await geminiService.generateRepositoryDocumentation(
            repositoryInfo,
            sourceFiles
        );

    if (
        typeof generatedContent !== "string" ||
        !generatedContent.trim()
    ) {
        const error = new Error(
            "Gemini returned empty documentation"
        );
        error.statusCode = 502;
        throw error;
    }

    // Save generated documentation in MongoDB
    const savedDocument =
        await documentationService.createDocumentation(
            repository._id,
            {
                title: `${name} - AI Generated Documentation`,
                type: "README",
                content: generatedContent,
                sourceCommit
            }
        );

    return {
        document: savedDocument,
        analyzedFiles: sourceFiles.length,
        sourceCommit
    };
};

module.exports = {
    generateAndSaveDocumentation,
    selectRelevantFiles,
    fetchSourceFiles
};
