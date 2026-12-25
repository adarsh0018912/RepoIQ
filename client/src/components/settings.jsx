
import { useEffect, useState } from "react";

import {
    User,
    GitBranch,
    Mail,
    LogOut,
    ShieldCheck,
    Loader2,
    AlertCircle,
    CheckCircle2,
    ExternalLink
} from "lucide-react";

import {
    getCurrentUser,
    loginWithGitHub,
    logoutUser
} from "../services/authService";

function Settings() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setLoading(true);
                setError("");

                const userData = await getCurrentUser();
                setUser(userData);

                const params = new URLSearchParams(window.location.search);

                if (params.get("auth") === "github_success") {
                    setSuccess("Successfully signed in with GitHub.");
                    window.history.replaceState({}, "", "/settings");
                }
            } catch (err) {
                setUser(null);
                setError(err.message || "Unable to load account details.");
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const handleGitHubLogin = () => {
        loginWithGitHub();
    };

    const handleLogout = async () => {
        try {
            setLoggingOut(true);
            setError("");

            await logoutUser();

            setUser(null);
            setSuccess("You have been logged out successfully.");
        } catch (err) {
            setError(err.message || "Logout failed.");
        } finally {
            setLoggingOut(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin mb-3" />
                <p>Loading your account...</p>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 text-white min-h-screen">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Settings</h1>
                    <p className="text-gray-400 mt-2">
                        Manage your RepoIQ account and authentication.
                    </p>
                </div>

                {/* Error message */}
                {error && (
                    <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center gap-3 text-red-400">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {/* Success message */}
                {success && (
                    <div className="mb-6 p-4 rounded-xl border border-green-500/30 bg-green-500/10 flex items-center gap-3 text-green-400">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <p>{success}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Left column */}
                    <div className="md:col-span-2 space-y-6">

                        {/* Profile */}
                        <section className="bg-[#111827] border border-gray-800 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <User className="w-5 h-5 text-blue-400" />
                                <h2 className="text-lg font-semibold">
                                    Profile Information
                                </h2>
                            </div>

                            {user ? (
                                <div className="flex flex-col sm:flex-row items-start gap-5">

                                    {user.avatarUrl ? (
                                        <img
                                            src={user.avatarUrl}
                                            alt="Profile"
                                            className="w-20 h-20 rounded-full border border-gray-700"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center">
                                            <User className="w-9 h-9 text-gray-400" />
                                        </div>
                                    )}

                                    <div className="space-y-4 flex-1 w-full">

                                        <div>
                                            <p className="text-sm text-gray-400 mb-1">
                                                Username
                                            </p>
                                            <p className="font-medium">
                                                {user.username}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-400 mb-1">
                                                Email Address
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <Mail className="w-4 h-4 text-gray-500" />
                                                <p>{user.email}</p>
                                            </div>
                                        </div>

                                        {user.githubUsername && (
                                            <div>
                                                <p className="text-sm text-gray-400 mb-1">
                                                    GitHub Username
                                                </p>

                                                <a
                                                    href={`https://github.com/${encodeURIComponent(user.githubUsername)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-2"
                                                >
                                                    @{user.githubUsername}
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            </div>
                                        )}

                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-400">
                                    Sign in to view your profile information.
                                </p>
                            )}
                        </section>

                        {/* GitHub Integration */}
                        <section className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

                            <div className="flex items-center gap-3 mb-5">
                                <GitBranch className="w-5 h-5 text-white" />
                                <h2 className="text-lg font-semibold">
                                    GitHub Integration
                                </h2>
                            </div>

                            {user?.githubUsername ? (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                                    <div>
                                        <div className="flex items-center gap-2 text-green-400 mb-2">
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span className="font-medium">
                                                GitHub account connected
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-400">
                                            Connected as @{user.githubUsername}
                                        </p>
                                    </div>

                                    <a
                                        href={`https://github.com/${encodeURIComponent(user.githubUsername)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-blue-400 hover:text-blue-300"
                                    >
                                        View GitHub Profile
                                    </a>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-gray-400 text-sm mb-5">
                                        {user
                                            ? "Your account is not currently linked to a GitHub identity."
                                            : "Sign in with GitHub to access your RepoIQ account."
                                        }
                                    </p>

                                    <button
                                        onClick={handleGitHubLogin}
                                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-medium hover:bg-gray-200 transition"
                                    >
                                        <GitBranch className="w-5 h-5" />
                                        Sign in with GitHub
                                    </button>
                                </div>
                            )}

                        </section>
                    </div>

                    {/* Right column */}
                    <div className="space-y-6">

                        {/* Security */}
                        <section className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

                            <div className="flex items-center gap-3 mb-5">
                                <ShieldCheck className="w-5 h-5 text-green-400" />
                                <h2 className="text-lg font-semibold">
                                    Security
                                </h2>
                            </div>

                            <div className="space-y-3">

                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-400">
                                        Authentication
                                    </span>

                                    <span className="text-sm text-green-400">
                                        {user ? "Active" : "Not signed in"}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-400">
                                        Provider
                                    </span>

                                    <span className="text-sm text-gray-300 capitalize">
                                        {user?.authProvider || "None"}
                                    </span>
                                </div>

                            </div>
                        </section>

                        {/* Account Session */}
                        <section className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

                            <h2 className="text-lg font-semibold mb-3">
                                Account Session
                            </h2>

                            <p className="text-sm text-gray-400 mb-5">
                                Sign out of your current RepoIQ session.
                            </p>

                            <button
                                onClick={handleLogout}
                                disabled={!user || loggingOut}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                {loggingOut ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <LogOut className="w-5 h-5" />
                                )}

                                {loggingOut ? "Logging out..." : "Logout"}
                            </button>

                        </section>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Settings;
