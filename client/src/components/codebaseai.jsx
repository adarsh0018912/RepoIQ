import { useEffect, useState } from "react";
import {
  Brain,
  Send,
  Sparkles,
  Code2,
  Network,
  FileText,
  Plus,
  Loader2,
  AlertCircle,
  FolderGit2,
} from "lucide-react";

import { getRepositories } from "../services/repositoryService";
import { askRepositoryQuestion } from "../services/codebaseAIService";

function CodebaseAI() {
  const [repositories, setRepositories] = useState([]);
  const [repositoryId, setRepositoryId] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingRepositories, setLoadingRepositories] = useState(true);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [error, setError] = useState("");

  const suggestions = [
    "Explain this project",
    "Explain the tech stack",
    "Explain the project architecture",
    "Explain an important code flow",
    "How do I run this project?",
  ];

  // Fetch repositories from MongoDB
  useEffect(() => {
    const fetchRepositories = async () => {
      try {
        setLoadingRepositories(true);
        setError("");

        const data = await getRepositories();

        setRepositories(data);

        if (data.length > 0) {
          setRepositoryId(data[0]._id);
        }
      } catch (err) {
        setError(err.message || "Failed to load repositories");
      } finally {
        setLoadingRepositories(false);
      }
    };

    fetchRepositories();
  }, []);

  const selectedRepository = repositories.find(
    (repo) => repo._id === repositoryId
  );

  // Start a new conversation
  const handleNewChat = () => {
    setMessages([]);
    setMessage("");
    setError("");
  };

  // Change selected repository
  const handleRepositoryChange = (e) => {
    setRepositoryId(e.target.value);
    handleNewChat();
  };

  // Send question to backend
  const handleSend = async () => {
    if (!message.trim() || !repositoryId || loadingAnswer) return;

    const question = message.trim();

    const history = messages.flatMap((msg) => {
      if (msg.role === "user") {
        return [{ role: "user", content: msg.content }];
      }

      if (msg.role === "assistant") {
        return [{ role: "model", content: msg.content }];
      }

      return [];
    });

    setMessages((prev) => [
      ...prev,
      { role: "user", content: question },
    ]);

    setMessage("");
    setError("");
    setLoadingAnswer(true);

    try {
      const result = await askRepositoryQuestion(
        repositoryId,
        question,
        history
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
        },
      ]);
    } catch (err) {
      setError(err.message || "Failed to generate answer");
    } finally {
      setLoadingAnswer(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-5 md:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Codebase AI</h1>
          <p className="text-sm text-zinc-500 mt-2">
            Ask questions and understand your codebase.
          </p>
        </div>

        <select
          value={repositoryId}
          onChange={handleRepositoryChange}
          disabled={loadingRepositories || repositories.length === 0}
          className="bg-[#111113] border border-zinc-800 rounded-lg px-4 py-3 text-sm outline-none"
        >
          {loadingRepositories ? (
            <option value="">Loading repositories...</option>
          ) : repositories.length === 0 ? (
            <option value="">No repositories available</option>
          ) : (
            repositories.map((repo) => (
              <option key={repo._id} value={repo._id}>
                {repo.fullName || repo.name}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Chat Workspace */}
      <div className="border border-zinc-800 bg-[#111113] rounded-2xl flex flex-col min-h-[600px]">

        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 p-5 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="bg-violet-500/10 text-violet-400 p-2 rounded-lg">
              <Brain size={21} />
            </div>

            <div>
              <h2 className="text-sm font-semibold">RepoIQ Assistant</h2>
              <p className="text-xs text-zinc-500">
                Analyzing: {selectedRepository?.fullName || "No repository selected"}
              </p>
              <p className="text-xs text-violet-400 mt-1">
                Ask unlimited questions about your repository.
              </p>
            </div>
          </div>

          <button
            onClick={handleNewChat}
            disabled={messages.length === 0 || loadingAnswer}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white border border-zinc-800 rounded-lg px-3 py-2 disabled:opacity-40"
          >
            <Plus size={16} />
            New Chat
          </button>
        </div>

        {/* Chat Content */}
        <div className="flex-1 p-6">

          {loadingRepositories ? (
            <div className="flex flex-col items-center justify-center min-h-[450px] text-zinc-500">
              <Loader2 className="animate-spin mb-3" size={25} />
              Loading repositories...
            </div>
          ) : repositories.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[450px] text-center">
              <FolderGit2 size={35} className="text-zinc-500 mb-4" />
              <h2 className="text-lg font-semibold">No repositories found</h2>
              <p className="text-sm text-zinc-500 mt-2">
                Add a repository before using Codebase AI.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center min-h-[450px]">
              <div className="bg-violet-500/10 text-violet-400 p-4 rounded-2xl mb-5">
                <Sparkles size={30} />
              </div>

              <h2 className="text-xl font-semibold">
                Understand your codebase with AI
              </h2>

              <p className="text-sm text-zinc-500 mt-3 max-w-md leading-6">
                Ask questions about your repository, explore its architecture,
                understand functions and discover how different files work together.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full max-w-2xl">
                {suggestions.map((question, index) => (
                  <button
                    key={question}
                    onClick={() => setMessage(question)}
                    className="flex items-center gap-3 text-left border border-zinc-800 hover:border-violet-500/50 bg-zinc-900/50 rounded-xl p-4 text-sm text-zinc-300 transition"
                  >
                    {index === 0 && <Brain size={17} />}
                    {index === 1 && <Code2 size={17} />}
                    {index === 2 && <Network size={17} />}
                    {index === 3 && <FileText size={17} />}
                    {index === 4 && <Sparkles size={17} />}
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 max-w-3xl mx-auto">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`rounded-2xl px-5 py-3 max-w-[90%] text-sm leading-6 ${
                      msg.role === "user"
                        ? "bg-violet-600 text-white rounded-br-sm"
                        : "bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-sm"
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">
                      {msg.content}
                    </div>

                    {msg.sources?.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-zinc-700">
                        <p className="text-xs font-semibold text-violet-400 mb-2">
                          Source Files
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((source, sourceIndex) => (
                            <span
                              key={`${source.path}-${sourceIndex}`}
                              className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md"
                            >
                              <FileText size={12} className="inline mr-1" />
                              {source.path}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loadingAnswer && (
                <div className="flex items-center gap-3 text-sm text-zinc-400">
                  <Loader2 size={17} className="animate-spin text-violet-400" />
                  Analyzing repository and generating answer...
                </div>
              )}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 mt-4">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

        </div>

        {/* Message Input */}
        <div className="p-5 border-t border-zinc-800">
          <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl px-4">
            <input
              value={message}
              disabled={
                loadingAnswer ||
                loadingRepositories ||
                repositories.length === 0
              }
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask a question about your codebase..."
              className="flex-1 min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-zinc-600 disabled:opacity-50"
            />

            <button
              onClick={handleSend}
              disabled={
                !message.trim() ||
                loadingAnswer ||
                !repositoryId
              }
              className="bg-violet-600 disabled:opacity-40 text-white p-2 rounded-lg"
              title="Send question"
            >
              {loadingAnswer ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
            </button>
          </div>

          <p className="text-xs text-zinc-600 mt-3 text-center">
            Powered by Gemini · Repository-aware AI assistance
          </p>
        </div>

      </div>
    </div>
  );
}

export default CodebaseAI;