
import { useEffect, useState } from "react";
import {
    FileText,
    Search,
    Sparkles,
    Plus,
    Clock3,
    CheckCircle2,
    Download,
    Copy,
    Pencil,
    ChevronRight,
    Trash2,
    X,
    Save,
    FolderGit2
} from "lucide-react";

import { getRepositories } from "../services/repositoryService";

import {
    getDocuments,
    createDocument,
    updateDocument,
    deleteDocument,
    generateAIDocumentation
} from "../services/documentationService";

const categories = [
    "All Documents",
    "README",
    "API Reference",
    "Setup Guide",
    "Module Documentation"
];

function Documentation() {
    const [repositories, setRepositories] = useState([]);
    const [selectedRepository, setSelectedRepository] = useState("");

    const [documents, setDocuments] = useState([]);
    const [activeDocument, setActiveDocument] = useState(null);

    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState("All Documents");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showEditor, setShowEditor] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        type: "README",
        content: ""
    });

    useEffect(() => {
        fetchRepositories();
    }, []);

    useEffect(() => {
        if (selectedRepository) {
            fetchDocuments(selectedRepository);
        } else {
            setDocuments([]);
            setActiveDocument(null);
            setLoading(false);
        }
    }, [selectedRepository]);

    // Fetch repositories
    const fetchRepositories = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getRepositories();

            setRepositories(data);

            if (data.length > 0) {
                setSelectedRepository(data[0]._id);
            }
        } catch (err) {
            setError(err.message || "Failed to load repositories");
        } finally {
            setLoading(false);
        }
    };

    // Fetch documentation
    const fetchDocuments = async (repositoryId) => {
        try {
            setLoading(true);
            setError("");

            const data = await getDocuments(repositoryId);

            setDocuments(data);

            setActiveDocument((current) => {
                if (!data.length) return null;

                if (current) {
                    const updated = data.find(
                        (doc) => doc._id === current._id
                    );

                    if (updated) return updated;
                }

                return data[0];
            });
        } catch (err) {
            setError(err.message || "Failed to load documentation");
        } finally {
            setLoading(false);
        }
    };

    // Open create editor
    const openCreateEditor = () => {
        setEditingId(null);

        setFormData({
            title: "",
            type: "README",
            content: ""
        });

        setShowEditor(true);
    };

    // Open edit editor
    const openEditEditor = () => {
        if (!activeDocument) return;

        setEditingId(activeDocument._id);

        setFormData({
            title: activeDocument.title,
            type: activeDocument.type,
            content: activeDocument.content
        });

        setShowEditor(true);
    };

    // Save documentation
    const handleSave = async (event) => {
        event.preventDefault();

        if (!selectedRepository) {
            setError("Please select a repository first.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await updateDocument(
                    selectedRepository,
                    editingId,
                    formData
                );
            } else {
                await createDocument(
                    selectedRepository,
                    formData
                );
            }

            setShowEditor(false);

            await fetchDocuments(selectedRepository);

            setSuccess(
                editingId
                    ? "Documentation updated successfully."
                    : "Documentation created successfully."
            );
        } catch (err) {
            setError(err.message || "Failed to save document");
        } finally {
            setSaving(false);
        }
    };

    // Generate documentation using AI
    const handleGenerateAI = async () => {
        if (!selectedRepository) {
            setError("Please select a repository first.");
            return;
        }

        try {
            setGenerating(true);
            setError("");
            setSuccess("");

            const generatedDocument = await generateAIDocumentation(
                selectedRepository
            );

            // Refresh documentation list
            const updatedDocuments = await getDocuments(
                selectedRepository
            );

            setDocuments(updatedDocuments);

            // Open newly generated document
            const newDocument = updatedDocuments.find(
                (doc) => doc._id === generatedDocument._id
            );

            setActiveDocument(newDocument || generatedDocument);

            setSuccess("AI documentation generated successfully.");
        } catch (err) {
            setError(
                err.message || "Failed to generate AI documentation"
            );
        } finally {
            setGenerating(false);
        }
    };

    // Delete documentation
    const handleDelete = async () => {
        if (!activeDocument || !selectedRepository) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this document?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteDocument(
                selectedRepository,
                activeDocument._id
            );

            await fetchDocuments(selectedRepository);

            setSuccess("Documentation deleted successfully.");
        } catch (err) {
            setError(err.message || "Failed to delete document");
        }
    };

    // Copy documentation
    const handleCopy = async () => {
        if (!activeDocument) return;

        try {
            await navigator.clipboard.writeText(
                activeDocument.content
            );

            setSuccess("Documentation copied to clipboard.");
        } catch {
            setError("Unable to copy document.");
        }
    };

    // Download documentation
    const handleDownload = () => {
        if (!activeDocument) return;

        const blob = new Blob(
            [activeDocument.content],
            { type: "text/markdown" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = activeDocument.title.endsWith(".md")
            ? activeDocument.title
            : `${activeDocument.title}.md`;

        link.click();

        URL.revokeObjectURL(url);
    };

    // Filter documents
    const filteredDocuments = documents.filter((doc) => {
        const matchesCategory =
            activeCategory === "All Documents" ||
            doc.type === activeCategory;

        const matchesSearch =
            doc.title.toLowerCase().includes(search.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    const selectedRepo = repositories.find(
        (repo) => repo._id === selectedRepository
    );

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 p-5 md:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

                <div>
                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
                        Documentation
                    </h1>

                    <p className="text-sm text-zinc-500 mt-2">
                        Generate, organize and manage your codebase documentation.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">

                    <button
                        onClick={handleGenerateAI}
                        disabled={!selectedRepository || generating}
                        className="flex items-center justify-center gap-2 border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 disabled:opacity-50 text-violet-300 rounded-lg px-5 py-3 text-sm font-medium transition"
                    >
                        <Sparkles size={17} />

                        {generating
                            ? "Generating..."
                            : "Generate with AI"}
                    </button>

                    <button
                        onClick={openCreateEditor}
                        disabled={!selectedRepository}
                        className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg px-5 py-3 text-sm font-medium transition"
                    >
                        <Plus size={17} />
                        Create Documentation
                    </button>

                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div className="mb-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                    {success}
                </div>
            )}

            {/* Repository selection */}
            <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5 mb-6">

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                        <FolderGit2 size={18} />
                        Select Repository
                    </div>

                    <select
                        value={selectedRepository}
                        onChange={(event) => {
                            setSelectedRepository(event.target.value);
                            setActiveDocument(null);
                        }}
                        className="flex-1 bg-[#09090b] border border-zinc-800 rounded-lg px-4 py-3 text-sm outline-none focus:border-violet-500"
                    >
                        <option value="">Select a repository</option>

                        {repositories.map((repo) => (
                            <option key={repo._id} value={repo._id}>
                                {repo.fullName || repo.name}
                            </option>
                        ))}
                    </select>

                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-zinc-500">Total Documents</p>
                        <FileText size={19} className="text-violet-400" />
                    </div>

                    <h2 className="text-2xl font-semibold mt-4">
                        {documents.length}
                    </h2>

                    <p className="text-xs text-zinc-500 mt-2">
                        In selected repository
                    </p>
                </div>

                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-zinc-500">README</p>
                        <CheckCircle2 size={19} className="text-emerald-400" />
                    </div>

                    <h2 className="text-2xl font-semibold mt-4">
                        {documents.filter(doc => doc.type === "README").length}
                    </h2>

                    <p className="text-xs text-zinc-500 mt-2">
                        README documents
                    </p>
                </div>

                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-zinc-500">Other Documents</p>
                        <Pencil size={19} className="text-amber-400" />
                    </div>

                    <h2 className="text-2xl font-semibold mt-4">
                        {documents.filter(doc => doc.type !== "README").length}
                    </h2>

                    <p className="text-xs text-zinc-500 mt-2">
                        Documentation files
                    </p>
                </div>

                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-zinc-500">Last Updated</p>
                        <Clock3 size={19} className="text-blue-400" />
                    </div>

                    <h2 className="text-lg font-semibold mt-4">
                        {documents.length
                            ? new Date(
                                documents[0].updatedAt ||
                                documents[0].createdAt
                            ).toLocaleDateString()
                            : "No updates"}
                    </h2>

                    <p className="text-xs text-zinc-500 mt-2">
                        Latest document
                    </p>
                </div>

            </div>

            {/* Document editor */}
            {showEditor && (
                <div className="border border-violet-500/30 bg-[#111113] rounded-xl p-5 md:p-6 mb-6">

                    <div className="flex items-center justify-between mb-5">

                        <h2 className="font-semibold">
                            {editingId
                                ? "Edit Documentation"
                                : "Create Documentation"}
                        </h2>

                        <button
                            onClick={() => setShowEditor(false)}
                            className="text-zinc-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>

                    </div>

                    <form onSubmit={handleSave} className="space-y-4">

                        <input
                            type="text"
                            required
                            placeholder="Document title"
                            value={formData.title}
                            onChange={(event) => setFormData({
                                ...formData,
                                title: event.target.value
                            })}
                            className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-4 py-3 text-sm outline-none focus:border-violet-500"
                        />

                        <select
                            value={formData.type}
                            onChange={(event) => setFormData({
                                ...formData,
                                type: event.target.value
                            })}
                            className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-4 py-3 text-sm outline-none focus:border-violet-500"
                        >
                            {categories.slice(1).map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                        <textarea
                            required
                            rows={12}
                            placeholder="Write your documentation in Markdown..."
                            value={formData.content}
                            onChange={(event) => setFormData({
                                ...formData,
                                content: event.target.value
                            })}
                            className="w-full bg-[#09090b] border border-zinc-800 rounded-lg px-4 py-3 text-sm font-mono outline-none focus:border-violet-500"
                        />

                        <div className="flex justify-end gap-3">

                            <button
                                type="button"
                                onClick={() => setShowEditor(false)}
                                className="px-4 py-2 rounded-lg border border-zinc-800 text-sm text-zinc-400 hover:text-white"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm font-medium"
                            >
                                <Save size={16} />
                                {saving ? "Saving..." : "Save Document"}
                            </button>

                        </div>
                    </form>
                </div>
            )}

            {/* Workspace */}
            {!loading && !repositories.length ? (
                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-10 text-center">
                    <FolderGit2 size={35} className="mx-auto text-zinc-500 mb-4" />

                    <h2 className="font-semibold">
                        No repositories found
                    </h2>

                    <p className="text-sm text-zinc-500 mt-2">
                        Add a GitHub repository first to manage its documentation.
                    </p>
                </div>
            ) : loading ? (
                <div className="border border-zinc-800 bg-[#111113] rounded-xl p-10 text-center text-zinc-400">
                    Loading documentation...
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

                    {/* Left Panel */}
                    <div className="lg:col-span-4 border border-zinc-800 bg-[#111113] rounded-xl p-5">

                        <h2 className="font-semibold text-sm mb-4">
                            Document Explorer
                        </h2>

                        <div className="relative mb-5">

                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search documents..."
                                className="w-full bg-[#09090b] border border-zinc-800 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-violet-500"
                            />

                        </div>

                        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-3">
                            Categories
                        </p>

                        <div className="space-y-1 mb-6">

                            {categories.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition ${
                                        activeCategory === category
                                            ? "bg-violet-500/10 text-violet-300"
                                            : "text-zinc-400 hover:bg-zinc-900"
                                    }`}
                                >
                                    <span>{category}</span>
                                    <ChevronRight size={15} />
                                </button>
                            ))}

                        </div>

                        <div className="border-t border-zinc-800 pt-5">

                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-3">
                                Documents
                            </p>

                            <div className="space-y-2">

                                {filteredDocuments.map((doc) => (
                                    <button
                                        key={doc._id}
                                        onClick={() => setActiveDocument(doc)}
                                        className={`w-full text-left p-3 rounded-lg border transition ${
                                            activeDocument?._id === doc._id
                                                ? "border-violet-500/40 bg-violet-500/10"
                                                : "border-transparent hover:bg-zinc-900"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">

                                            <FileText
                                                size={16}
                                                className="text-violet-400 shrink-0"
                                            />

                                            <span className="text-sm truncate">
                                                {doc.title}
                                            </span>

                                        </div>

                                        <p className="text-xs text-zinc-500 mt-2 ml-6">
                                            {doc.type}
                                        </p>
                                    </button>
                                ))}

                                {!filteredDocuments.length && (
                                    <p className="text-sm text-zinc-500 py-4">
                                        No documents found.
                                    </p>
                                )}

                            </div>
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div className="lg:col-span-8 border border-zinc-800 bg-[#111113] rounded-xl p-5 md:p-6">

                        {activeDocument ? (
                            <>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-5">

                                    <div>
                                        <div className="flex items-center gap-2">

                                            <FileText
                                                size={18}
                                                className="text-violet-400"
                                            />

                                            <h2 className="font-semibold text-sm">
                                                {activeDocument.title}
                                            </h2>

                                        </div>

                                        <p className="text-xs text-zinc-500 mt-2">
                                            {selectedRepo?.fullName || selectedRepo?.name} · {activeDocument.type}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">

                                        <button
                                            onClick={handleCopy}
                                            className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition"
                                            title="Copy document"
                                        >
                                            <Copy size={16} />
                                        </button>

                                        <button
                                            onClick={handleDownload}
                                            className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition"
                                            title="Download document"
                                        >
                                            <Download size={16} />
                                        </button>

                                        <button
                                            onClick={openEditEditor}
                                            className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition"
                                            title="Edit document"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            onClick={handleDelete}
                                            className="p-2 rounded-lg border border-zinc-800 text-red-400 hover:bg-red-500/10 transition"
                                            title="Delete document"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>
                                </div>

                                <div className="mt-6">
                                    <pre className="whitespace-pre-wrap text-sm text-zinc-300 leading-7 font-mono overflow-x-auto">
                                        {activeDocument.content}
                                    </pre>
                                </div>
                            </>
                        ) : (
                            <div className="flex min-h-[350px] flex-col items-center justify-center text-center">

                                <FileText
                                    size={35}
                                    className="text-zinc-600 mb-4"
                                />

                                <h2 className="font-semibold">
                                    No document selected
                                </h2>

                                <p className="text-sm text-zinc-500 mt-2">
                                    {documents.length
                                        ? "Select a document from the explorer."
                                        : "Create your first document for this repository."}
                                </p>

                                {!documents.length && (
                                    <button
                                        onClick={openCreateEditor}
                                        className="mt-5 flex items-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-lg px-4 py-2 text-sm"
                                    >
                                        <Plus size={16} />
                                        Create Document
                                    </button>
                                )}

                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* AI generation overlay */}
            {generating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-5">
                    <div className="w-full max-w-sm rounded-2xl border border-violet-500/30 bg-[#111113] p-8 text-center">

                        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/10">
                            <Sparkles
                                size={28}
                                className="text-violet-400 animate-pulse"
                            />
                        </div>

                        <h2 className="text-lg font-semibold">
                            Analyzing Repository
                        </h2>

                        <p className="mt-2 text-sm text-zinc-400">
                            Gemini is analyzing your source files and generating technical documentation.
                        </p>

                        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                            <div className="h-full w-1/2 rounded-full bg-violet-500 animate-pulse" />
                        </div>

                        <p className="mt-4 text-xs text-zinc-500">
                            This may take a little while. Please don't close this page.
                        </p>

                    </div>
                </div>
            )}

        </div>
    );
}

export default Documentation;
