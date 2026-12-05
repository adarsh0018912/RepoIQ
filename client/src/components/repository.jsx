import { useState, useEffect } from "react";
import {
  GitFork,
  Plus,
  Search,
  GitBranch,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Code2,
  RefreshCw,
  Trash2,
  BookOpen,
  Sparkles,
} from "lucide-react";

import {
  getRepositories,
  addRepository,
  deleteRepository,
} from "../services/repositoryService";

const filters = ["All", "Analyzed", "Processing", "Failed"];

function Repository() {
  const [repositories, setRepositories] = useState([]);
  const [repoUrl, setRepoUrl] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Fetch repositories from backend when component loads
  useEffect(() => {
    fetchRepositories();
  }, []);

  async function fetchRepositories() {
    try {
      setLoading(true);
      const data = await getRepositories();
      setRepositories(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch repositories.");
    } finally {
      setLoading(false);
    }
  }

  const analyzed = repositories.filter(
    (repo) => repo.status === "Analyzed"
  ).length;

  const processing = repositories.filter(
    (repo) => repo.status === "Processing"
  ).length;

  const failed = repositories.filter(
    (repo) => repo.status === "Failed"
  ).length;

  const filteredRepositories = repositories.filter((repo) => {
    const matchesSearch =
      (repo.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (repo.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" || repo.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Add repository through backend API
  async function handleAddRepository(event) {
    event.preventDefault();

    const url = repoUrl.trim();

    const githubPattern =
      /^https:\/\/github\.com\/[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+\/?$/;

    if (!githubPattern.test(url)) {
      setError("Enter a valid GitHub repository URL.");
      return;
    }

    const parts = url.replace(/\/$/, "").split("/");
    const owner = parts[parts.length - 2];
    const name = parts[parts.length - 1].replace(/\.git$/, "");

    const alreadyExists = repositories.some(
      (repo) =>
        repo.owner?.toLowerCase() === owner.toLowerCase() &&
        repo.name?.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setError("This repository has already been added.");
      return;
    }

    try {
      setAdding(true);
      setError("");

      await addRepository(url);

      // Fetch updated repository list from MongoDB
      await fetchRepositories();

      setRepoUrl("");
      setActiveFilter("All");
      setSearch("");
    } catch (err) {
      setError(err.message || "Failed to add repository.");
    } finally {
      setAdding(false);
    }
  }

  // Re-analysis will be connected later
  function handleReanalyze(id) {
    setError("Re-analysis functionality will be connected later.");
  }

  // Delete repository through backend API
  async function handleDelete(id) {
    try {
      setError("");

      await deleteRepository(id);

      setRepositories((previous) =>
        previous.filter((repo) => repo.id !== id && repo._id !== id)
      );
    } catch (err) {
      setError(err.message || "Failed to delete repository.");
    }
  }

  function getStatusIcon(status) {
    if (status === "Analyzed") return <CheckCircle2 size={14} />;
    if (status === "Processing") return <LoaderCircle size={14} />;
    return <AlertCircle size={14} />;
  }

  function getStatusStyle(status) {
    if (status === "Analyzed") {
      return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
    }

    if (status === "Processing") {
      return "text-blue-400 bg-blue-400/10 border-blue-400/20";
    }

    return "text-red-400 bg-red-400/10 border-red-400/20";
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-5 md:p-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Repositories
          </h1>

          <p className="text-sm text-zinc-500 mt-2">
            Connect, manage and analyze your GitHub codebases.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400 border border-zinc-800 rounded-lg px-3 py-2 w-fit">
          <Sparkles size={15} className="text-violet-400" />
          AI Codebase Workspace
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

        <StatCard
          title="Total Repositories"
          value={repositories.length}
          icon={<GitFork size={19} />}
          color="text-violet-400"
        />

        <StatCard
          title="Analyzed"
          value={analyzed}
          icon={<CheckCircle2 size={19} />}
          color="text-emerald-400"
        />

        <StatCard
          title="Processing"
          value={processing}
          icon={<LoaderCircle size={19} />}
          color="text-blue-400"
        />

        <StatCard
          title="Failed"
          value={failed}
          icon={<AlertCircle size={19} />}
          color="text-red-400"
        />

      </div>

      {/* Add Repository */}
      <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5 md:p-6 mb-8">

        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400">
            <Plus size={19} />
          </div>

          <h2 className="text-lg font-medium">
            Add a Repository
          </h2>
        </div>

        <p className="text-sm text-zinc-500 mb-5">
          Connect a GitHub repository to generate documentation and
          understand your codebase.
        </p>

        <form
          onSubmit={handleAddRepository}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <GitFork
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              type="text"
              value={repoUrl}
              onChange={(event) => {
                setRepoUrl(event.target.value);
                setError("");
              }}
              placeholder="https://github.com/username/repository"
              className="w-full bg-[#09090b] border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-violet-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={adding}
            className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg px-5 py-3 text-sm font-medium transition"
          >
            {adding ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}

            {adding ? "Adding..." : "Add Repository"}
          </button>
        </form>

        {error && (
          <p className="text-sm text-red-400 mt-3">
            {error}
          </p>
        )}

        <div className="flex items-center gap-2 mt-4 text-xs text-zinc-500">
          <AlertCircle size={14} />
          Public repositories and authorized private repositories will be supported.
        </div>

      </div>

      {/* Repository List Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">

        <div>
          <h2 className="text-lg font-semibold">
            Your Repositories
          </h2>

          <p className="text-xs text-zinc-500 mt-1">
            Manage all your connected codebases.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search repositories..."
            className="w-full bg-[#111113] border border-zinc-800 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </div>

      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 rounded-lg text-xs font-medium border transition ${
              activeFilter === filter
                ? "bg-violet-500/10 border-violet-500/40 text-violet-300"
                : "bg-[#111113] border-zinc-800 text-zinc-400 hover:border-zinc-600"
            }`}
          >
            {filter}

            {filter === "All" && (
              <span className="ml-2">{repositories.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Repository Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400 gap-3">
          <LoaderCircle size={20} className="animate-spin" />
          <p className="text-sm">Loading repositories...</p>
        </div>
      ) : filteredRepositories.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-xl py-16 text-center">
          <BookOpen size={30} className="mx-auto text-zinc-600 mb-3" />

          <h3 className="text-sm font-medium text-zinc-300">
            No repositories found
          </h3>

          <p className="text-xs text-zinc-500 mt-2">
            Try another search or change your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredRepositories.map((repo) => (
            <div
              key={repo._id || repo.id}
              className="border border-zinc-800 bg-[#111113] rounded-xl p-5 hover:border-zinc-700 transition"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2.5 bg-zinc-800/70 rounded-lg text-zinc-300">
                    <GitFork size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-medium text-sm truncate">
                      {repo.name}
                    </h3>

                    <p className="text-xs text-zinc-500 mt-1">
                      {repo.owner}
                    </p>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 text-xs border rounded-full px-2.5 py-1 shrink-0 ${getStatusStyle(repo.status || "Failed")}`}
                >
                  {getStatusIcon(repo.status || "Failed")}
                  {repo.status || "Unknown"}
                </span>

              </div>

              <p className="text-sm text-zinc-400 leading-6 mt-4 min-h-12">
                {repo.description || "No repository description available."}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 mt-4">

                <span className="flex items-center gap-1.5">
                  <Code2 size={14} />
                  {repo.language || "Unknown"}
                </span>

                <span className="flex items-center gap-1.5">
                  <GitBranch size={14} />
                  {repo.defaultBranch || repo.branch || "main"}
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {repo.createdAt
                    ? new Date(repo.createdAt).toLocaleDateString()
                    : repo.updated || "Unknown"}
                </span>

              </div>

              <div className="border-t border-zinc-800 mt-5 pt-4 flex items-center justify-between gap-3">

                <span className="text-xs text-zinc-500">
                  {repo.isPrivate ? "Private" : "Public"} · {repo.stars || 0} stars
                </span>

                <div className="flex items-center gap-2">

                  <button
                    onClick={() => handleReanalyze(repo._id || repo.id)}
                    title="Re-analyze repository"
                    className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-violet-400 hover:border-violet-500/40 transition"
                  >
                    <RefreshCw size={15} />
                  </button>

                  <button
                    onClick={() => handleDelete(repo._id || repo.id)}
                    title="Remove repository"
                    className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition"
                  >
                    <Trash2 size={15} />
                  </button>

                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-zinc-600 text-center mt-8">
        Repository data is fetched from your backend and stored in MongoDB.
      </p>

    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{title}</p>
        <span className={color}>{icon}</span>
      </div>

      <h2 className="text-2xl font-semibold mt-4">
        {value}
      </h2>
    </div>
  );
}

export default Repository;