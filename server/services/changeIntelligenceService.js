
const githubService = require("./githubService");

const getRepositoryChanges = async (repository) => {
    if (!repository) {
        throw new Error("Repository information is required");
    }

    const commits = await githubService.getCommits(
        repository.owner,
        repository.name
    );

    const detailedCommits = await Promise.all(
        commits.map(async (commit) => {
            const details = await githubService.getCommitDetails(
                repository.owner,
                repository.name,
                commit.sha
            );

            return {
                sha: details.sha,
                message: details.commit.message,
                author: details.commit.author?.name || "Unknown",
                authorUsername: details.author?.login || "Unknown",
                date: details.commit.author?.date || null,
                htmlUrl: details.html_url,
                additions: details.stats?.additions || 0,
                deletions: details.stats?.deletions || 0,
                totalChanges: details.stats?.total || 0,
                files: (details.files || []).map((file) => ({
                    filename: file.filename,
                    status: file.status,
                    additions: file.additions,
                    deletions: file.deletions,
                    changes: file.changes,
                    patch: file.patch || null
                }))
            };
        })
    );

    const allFiles = detailedCommits.flatMap(
        (commit) => commit.files
    );

    return {
        totalCommits: detailedCommits.length,
        totalFilesChanged: new Set(
            allFiles.map((file) => file.filename)
        ).size,
        totalAdditions: detailedCommits.reduce(
            (sum, commit) => sum + commit.additions, 0
        ),
        totalDeletions: detailedCommits.reduce(
            (sum, commit) => sum + commit.deletions, 0
        ),
        commits: detailedCommits
    };
};

module.exports = {
    getRepositoryChanges
};
