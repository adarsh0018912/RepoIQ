
import { useState, useEffect } from "react";

import {
    Plus,
    LayoutDashboard,
    FolderGit2,
    FileText,
    BrainCircuit,
    Network,
    GitBranch,
    Settings,
    Menu,
    X,
    Code2,
    RefreshCw,
    User
} from "lucide-react";

import Repository from "./components/repository";
import Documentation from "./components/documentation";
import CodebaseAI from "./components/codebaseai";
import Architecture from "./components/architecture";
import ChangeIntelligence from "./components/changeintelligence";
import SettingsPage from "./components/settings";

import { addRepository, getRepositories } from "./services/repositoryService";
import { getDocuments } from "./services/documentationService";
import { getArchitecture } from "./services/architectureService";
import { getCurrentUser } from "./services/authService";

function App() {
    const [repoUrl, setRepoUrl] = useState("");

    const [activePage, setActivePage] = useState(() => {
        return window.location.pathname === "/settings"
            ? "Settings"
            : "Overview";
    });

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [user, setUser] = useState(null);

    // Dashboard data
    const [repositories, setRepositories] = useState([]);
    const [totalDocuments, setTotalDocuments] = useState(0);
    const [totalArchitectureFiles, setTotalArchitectureFiles] = useState(0);
    const [dashboardLoading, setDashboardLoading] = useState(true);
    const [dashboardError, setDashboardError] = useState("");

    const navigation = [
        { name: "Overview", icon: LayoutDashboard },
        { name: "Repositories", icon: FolderGit2 },
        { name: "Documentation", icon: FileText },
        { name: "Codebase AI", icon: BrainCircuit },
        { name: "Architecture", icon: Network },
        { name: "Change Intelligence", icon: GitBranch },
        { name: "Settings", icon: Settings },
    ];

    // Fetch authenticated user
    useEffect(() => {
        async function fetchUser() {
            try {
                const userData = await getCurrentUser();
                setUser(userData);
            } catch {
                setUser(null);
            }
        }

        fetchUser();
    }, []);

    // Handle browser back and forward
    useEffect(() => {
        const handlePopState = () => {
            setActivePage(
                window.location.pathname === "/settings"
                    ? "Settings"
                    : "Overview"
            );
        };

        window.addEventListener("popstate", handlePopState);

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    // Fetch Dashboard Data
    async function fetchDashboardData() {
        try {
            setDashboardLoading(true);
            setDashboardError("");

            const repoData = await getRepositories();

            const repoList = repoData || [];
            setRepositories(repoList);

            let documentCount = 0;
            let architectureFileCount = 0;

            const results = await Promise.allSettled(
                repoList.map(async (repo) => {
                    const [documents, architecture] = await Promise.all([
                        getDocuments(repo._id),
                        getArchitecture(repo._id)
                    ]);

                    return {
                        documentCount: documents?.length || 0,
                        architectureFileCount:
                            architecture?.summary?.totalFiles ||
                            architecture?.nodes?.length ||
                            0
                    };
                })
            );

            results.forEach((result) => {
                if (result.status === "fulfilled") {
                    documentCount += result.value.documentCount;
                    architectureFileCount += result.value.architectureFileCount;
                }
            });

            setTotalDocuments(documentCount);
            setTotalArchitectureFiles(architectureFileCount);

        } catch (err) {
            setDashboardError(
                err.message || "Failed to load dashboard data"
            );
        } finally {
            setDashboardLoading(false);
        }
    }

    useEffect(() => {
        fetchDashboardData();
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        if (!repoUrl.trim()) {
            setError("Please enter a GitHub repository URL.");
            setSuccess("");
            return;
        }

        try {
            setAdding(true);
            setError("");
            setSuccess("");

            await addRepository(repoUrl.trim());

            setRepoUrl("");
            setSuccess("Repository added successfully!");

            await fetchDashboardData();

        } catch (err) {
            setError(err.message || "Failed to add repository.");
        } finally {
            setAdding(false);
        }
    }

    function handleNavigation(page) {
        setActivePage(page);
        setSidebarOpen(false);

        const targetPath = page === "Settings" ? "/settings" : "/";

        if (window.location.pathname !== targetPath) {
            window.history.pushState({}, "", targetPath);
        }
    }

    const dashboardStats = [
        {
            label: "Total Repositories",
            value: repositories.length,
            icon: FolderGit2,
            color: "text-indigo-400",
            description: "Connected repositories"
        },
        {
            label: "Total Documentation",
            value: totalDocuments,
            icon: FileText,
            color: "text-green-400",
            description: "Saved documents"
        },
        {
            label: "Architecture Files",
            value: totalArchitectureFiles,
            icon: Code2,
            color: "text-cyan-400",
            description: "Analyzed source files"
        },
        {
            label: "Codebase AI",
            value: "Ready",
            icon: BrainCircuit,
            color: "text-purple-400",
            description: "AI workspace"
        }
    ];

    return (
        <div className="min-h-screen bg-[#080b14] text-white">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[#0d1220] transition-transform duration-300 lg:translate-x-0 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                            <FolderGit2 size={23} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-wide">
                                RepoIQ
                            </h1>
                            <p className="text-xs text-gray-500">
                                Repository Intelligence
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="text-gray-400 hover:text-white lg:hidden"
                    >
                        <X size={22} />
                    </button>
                </div>

                <nav className="flex-1 space-y-2 px-4 py-6">
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Workspace
                    </p>

                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = activePage === item.name;

                        return (
                            <button
                                key={item.name}
                                onClick={() => handleNavigation(item.name)}
                                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                                    isActive
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                }`}
                            >
                                <Icon size={19} />
                                {item.name}
                            </button>
                        );
                    })}
                </nav>

                <div className="border-t border-white/10 p-5">
                    <p className="text-xs text-gray-500">
                        RepoIQ
                    </p>
                    <p className="mt-1 text-sm text-gray-300">
                        AI-Powered Repository Analysis
                    </p>
                </div>
            </aside>

            {/* Main content */}
            <main className="min-h-screen lg:ml-64">

                {/* Top navbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#080b14]/90 px-5 backdrop-blur-md md:px-8">

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="text-gray-400 hover:text-white lg:hidden"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="text-lg font-semibold">
                                {activePage}
                            </h2>
                            <p className="hidden text-xs text-gray-500 sm:block">
                                Manage and understand your repositories
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">
                                {user?.username || "Guest"}
                            </p>
                            <p className="text-xs text-gray-500">
                                {user?.email || "Not signed in"}
                            </p>
                        </div>

                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt="Profile"
                                className="h-10 w-10 rounded-full border border-white/10"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold">
                                {user?.username?.charAt(0)?.toUpperCase() || (
                                    <User size={19} />
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <div className="p-5 md:p-8">

                    {/* Overview */}
                    {activePage === "Overview" && (
                        <section className="mx-auto max-w-7xl">

                            <div className="mb-10">
                                <h1 className="text-3xl font-bold md:text-4xl">
                                    Welcome to RepoIQ
                                </h1>

                                <p className="mt-3 max-w-2xl text-gray-400">
                                    Understand your GitHub repositories,
                                    generate documentation, and explore
                                    your codebase with AI.
                                </p>
                            </div>

                            {/* Dashboard Statistics */}
                            <div className="mb-10">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="text-xl font-semibold">
                                        Workspace Overview
                                    </h2>

                                    <button
                                        onClick={fetchDashboardData}
                                        disabled={dashboardLoading}
                                        className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                                    >
                                        <RefreshCw
                                            size={14}
                                            className={dashboardLoading ? "animate-spin" : ""}
                                        />
                                        Refresh
                                    </button>
                                </div>

                                {dashboardError && (
                                    <p className="mb-4 text-sm text-red-400">
                                        {dashboardError}
                                    </p>
                                )}

                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    {dashboardStats.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <div
                                                key={item.label}
                                                className="rounded-xl border border-white/10 bg-[#111827] p-5"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm text-gray-400">
                                                        {item.label}
                                                    </p>

                                                    <Icon
                                                        size={22}
                                                        className={item.color}
                                                    />
                                                </div>

                                                <h3 className="mt-5 text-3xl font-bold">
                                                    {dashboardLoading
                                                        ? "..."
                                                        : item.value}
                                                </h3>

                                                <p className="mt-2 text-xs text-gray-500">
                                                    {item.description}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Add repository */}
                            <div className="mb-10 rounded-2xl border border-white/10 bg-[#111827] p-6 md:p-8">
                                <div className="mb-6">
                                    <h2 className="text-xl font-semibold">
                                        Add a Repository
                                    </h2>

                                    <p className="mt-2 text-sm text-gray-400">
                                        Connect a public GitHub repository
                                        to start analyzing your codebase.
                                    </p>
                                </div>

                                <form
                                    onSubmit={handleSubmit}
                                    className="flex flex-col gap-3 sm:flex-row"
                                >
                                    <input
                                        type="url"
                                        value={repoUrl}
                                        onChange={(event) => {
                                            setRepoUrl(event.target.value);
                                            setError("");
                                            setSuccess("");
                                        }}
                                        placeholder="https://github.com/username/repository"
                                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500"
                                    />

                                    <button
                                        type="submit"
                                        disabled={adding}
                                        className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Plus size={18} />
                                        {adding ? "Adding..." : "Add Repository"}
                                    </button>
                                </form>

                                {error && (
                                    <p className="mt-3 text-sm text-red-400">
                                        {error}
                                    </p>
                                )}

                                {success && (
                                    <p className="mt-3 text-sm text-green-400">
                                        {success}
                                    </p>
                                )}
                            </div>

                            {/* Recent Repositories */}
                            <div className="mb-10">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Recent Repositories
                                        </h2>
                                        <p className="mt-2 text-sm text-gray-400">
                                            Your connected GitHub projects.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleNavigation("Repositories")}
                                        className="text-sm text-indigo-400 hover:text-indigo-300"
                                    >
                                        View all
                                    </button>
                                </div>

                                {dashboardLoading ? (
                                    <p className="text-sm text-gray-500">
                                        Loading repositories...
                                    </p>
                                ) : repositories.length === 0 ? (
                                    <div className="rounded-xl border border-white/10 bg-[#111827] p-8 text-center">
                                        <FolderGit2
                                            size={32}
                                            className="mx-auto mb-3 text-gray-500"
                                        />
                                        <p className="text-sm text-gray-400">
                                            No repositories connected yet.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {repositories.slice(0, 4).map((repo) => (
                                            <div
                                                key={repo._id}
                                                className="rounded-xl border border-white/10 bg-[#111827] p-5"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <FolderGit2
                                                        size={21}
                                                        className="text-indigo-400"
                                                    />

                                                    <div className="min-w-0">
                                                        <h3 className="truncate font-semibold">
                                                            {repo.fullName || repo.name}
                                                        </h3>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            {repo.language || "Repository"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Features */}
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold">
                                    Explore RepoIQ
                                </h2>

                                <p className="mt-2 text-sm text-gray-400">
                                    Tools to understand and manage your codebase.
                                </p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                                <div className="rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/50">
                                    <FolderGit2 size={27} className="mb-4 text-indigo-400" />
                                    <h3 className="font-semibold">Repository Management</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Connect and manage your GitHub repositories in one place.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/50">
                                    <FileText size={27} className="mb-4 text-green-400" />
                                    <h3 className="font-semibold">Documentation</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Create and manage structured technical documentation.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/50">
                                    <BrainCircuit size={27} className="mb-4 text-purple-400" />
                                    <h3 className="font-semibold">Codebase AI</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Ask questions and understand your repository using AI.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/50">
                                    <Network size={27} className="mb-4 text-cyan-400" />
                                    <h3 className="font-semibold">Architecture Insights</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Explore project structure, dependencies, and connections.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/50">
                                    <GitBranch size={27} className="mb-4 text-orange-400" />
                                    <h3 className="font-semibold">Change Intelligence</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Track repository changes and understand code evolution.
                                    </p>
                                </div>

                            </div>
                        </section>
                    )}

                    {/* Other pages */}
                    {activePage === "Repositories" && <Repository />}

                    {activePage === "Documentation" && <Documentation />}

                    {activePage === "Codebase AI" && <CodebaseAI />}

                    {activePage === "Architecture" && <Architecture />}

                    {activePage === "Change Intelligence" && <ChangeIntelligence />}

                    {activePage === "Settings" && (
                        <SettingsPage />
                    )}

                </div>
            </main>
        </div>
    );
}

export default App;
