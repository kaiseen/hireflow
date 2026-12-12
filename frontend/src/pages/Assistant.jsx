
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
    Bot,
    Send,
    Sparkles,
    Trash2,
    Search,
    Users,
    Briefcase,
    BarChart3,
    ArrowUpRight,
    AlertCircle,
    Loader2,
    ShieldCheck
} from "lucide-react";

import api from "../services/api";
import ChatMessage from "../components/ChatMessage";

const suggestions = [
    {
        icon: Search,
        title: "Find skilled candidates",
        description: "Search candidates by skills and notice period",
        question: "Find React developers with a notice period of 15 days or less.",
        color: "bg-indigo-50 text-indigo-600"
    },
    {
        icon: Users,
        title: "Immediate joiners",
        description: "Find candidates available to join now",
        question: "Which candidates can join immediately?",
        color: "bg-emerald-50 text-emerald-600"
    },
    {
        icon: Briefcase,
        title: "Explore open positions",
        description: "Review current hiring opportunities",
        question: "Show all open jobs.",
        color: "bg-blue-50 text-blue-600"
    },
    {
        icon: BarChart3,
        title: "Recruitment insights",
        description: "Understand your hiring pipeline",
        question: "Summarize the recruitment pipeline.",
        color: "bg-violet-50 text-violet-600"
    }
];

export default function Assistant() {

    const { user } = useAuth();

    const storageKey = `hireflow_chat_${user?.id || user?._id}`;

    const [messages, setMessages] = useState(() => {
        try {
            const saved = sessionStorage.getItem(storageKey);

            const parsed = saved ? JSON.parse(saved) : [];

            return Array.isArray(parsed) ? parsed : [];

        } catch {
            return [];
        }
    });
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const scrollRef = useRef(null);
    const textareaRef = useRef(null);
    const sendingRef = useRef(false);


    useEffect(() => {
        try {
            sessionStorage.setItem(
                storageKey,
                JSON.stringify(messages)
            );
        } catch (error) {
            console.error("Unable to save chat history", error);
        }
    }, [messages, storageKey]);


    useEffect(() => {

        const container = scrollRef.current;

        if (container) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: "smooth"
            });
        }

    }, [messages, loading, error]);

    useEffect(() => {

        const textarea = textareaRef.current;

        if (textarea) {
            textarea.style.height = "auto";

            textarea.style.height =
                `${Math.min(textarea.scrollHeight, 140)}px`;
        }

    }, [input]);

    const sendMessage = async (question = input) => {

        const text = question.trim();

        if (!text || sendingRef.current) return;

        if (text.length > 2000) {
            setError("Please keep your message under 2000 characters.");
            return;
        }

        sendingRef.current = true;

        setError("");
        setInput("");
        setLoading(true);

        const history = messages
            .slice(-10)
            .map(message => ({
                role: message.role,
                content: message.content.slice(0, 4000)
            }));

        setMessages(previous => [
            ...previous,
            {
                role: "user",
                content: text
            }
        ]);

        try {

            const response = await api.post(
                "/assistant/chat",
                {
                    message: text,
                    history
                }
            );

            const data = response.data.data;

            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    content: data.answer,
                    sources: data.sources || [],
                    toolTrace: data.toolTrace || []
                }
            ]);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to connect to AI assistant. Please try again."
            );

            // Remove the failed message to avoid duplicate
            // history when the user retries.

            setMessages(previous => previous.slice(0, -1));

            setInput(text);

        } finally {

            sendingRef.current = false;
            setLoading(false);

        }
    };

    const clearChat = () => {

        if (sendingRef.current) return;

        if (
            messages.length > 0 &&
            !window.confirm("Clear this conversation?")
        ) return;

        sessionStorage.removeItem(storageKey);

        setMessages([]);
        setInput("");
        setError("");
    };

    return (
        <div className="flex h-full min-h-0 flex-col gap-4">

            {/* Page header */}

            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                        <Sparkles size={25} />
                    </div>

                    <div>

                        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                            AI Assistant
                        </h1>

                        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                            Your intelligent recruitment workspace
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    disabled={loading}
                    onClick={clearChat}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-red-200 hover:text-red-600 disabled:opacity-50"
                >
                    <Trash2 size={16} />
                    Clear chat
                </button>

            </header>

            {/* Chat panel */}

            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Assistant information */}

                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">

                    <div className="flex items-center gap-2">

                        <Bot size={18} className="text-indigo-600" />

                        <span className="text-sm font-semibold text-slate-700">
                            HireFlow Assistant
                        </span>

                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">

                        <ShieldCheck
                            size={15}
                            className="text-indigo-500"
                        />

                        <span className="hidden sm:inline">
                            Approval required for AI changes
                        </span>

                    </div>

                </div>

                {/* Scrollable messages */}

                <div
                    ref={scrollRef}
                    className="min-h-0 flex-1 overflow-y-auto bg-slate-50/50"
                >

                    {messages.length === 0 && !loading ? (

                        <div className="flex min-h-full items-center justify-center p-5 sm:p-8">

                            <div className="w-full max-w-2xl">

                                <div className="text-center">

                                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-200">

                                        <Sparkles size={38} />

                                    </div>

                                    <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-indigo-600">
                                        HireFlow Intelligence
                                    </p>

                                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        How can I help you today?
                                    </h2>

                                    <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
                                        Search candidates, explore jobs, analyze
                                        hiring trends and retrieve answers from
                                        your recruitment documents.
                                    </p>

                                </div>

                                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                    {suggestions.map(item => (

                                        <button
                                            type="button"
                                            key={item.title}
                                            onClick={() => sendMessage(item.question)}
                                            className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                                        >

                                            <div className="flex items-center justify-between">

                                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>

                                                    <item.icon size={20} />

                                                </div>

                                                <ArrowUpRight
                                                    size={18}
                                                    className="text-slate-300 transition group-hover:text-indigo-600"
                                                />

                                            </div>

                                            <h3 className="mt-3 text-sm font-semibold text-slate-800">
                                                {item.title}
                                            </h3>

                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {item.description}
                                            </p>

                                        </button>

                                    ))}

                                </div>

                                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">

                                    <ShieldCheck size={15} />

                                    Grounded answers with source citations

                                </div>

                            </div>

                        </div>

                    ) : (

                        <div className="mx-auto max-w-4xl space-y-8 p-4 sm:p-7">

                            {messages.map((message, index) => (

                                <ChatMessage
                                    key={index}
                                    message={message}
                                    index={index}
                                />

                            ))}

                            {loading && (

                                <div
                                    role="status"
                                    className="flex items-start gap-3"
                                >

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">

                                        <Bot size={23} />

                                    </div>

                                    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">

                                        <div className="flex items-center gap-3">

                                            <div className="flex gap-1">

                                                {[0, 150, 300].map(delay => (

                                                    <span
                                                        key={delay}
                                                        style={{
                                                            animationDelay: `${delay}ms`
                                                        }}
                                                        className="h-2 w-2 animate-bounce rounded-full bg-indigo-500"
                                                    />

                                                ))}

                                            </div>

                                            <span className="text-sm text-slate-500">
                                                Searching recruitment data...
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            )}

                        </div>

                    )}

                </div>

                {/* Message composer */}

                <div className="shrink-0 border-t border-slate-100 bg-white p-3 sm:p-5">

                    <div className="mx-auto max-w-4xl">

                        {error && (

                            <div
                                role="alert"
                                className="mb-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600"
                            >

                                <AlertCircle
                                    size={18}
                                    className="shrink-0"
                                />

                                {error}

                            </div>

                        )}

                        <form
                            onSubmit={event => {
                                event.preventDefault();
                                sendMessage();
                            }}
                            className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50"
                        >

                            <textarea
                                ref={textareaRef}
                                rows={1}
                                maxLength={2000}
                                value={input}
                                disabled={loading}
                                aria-label="Message to AI assistant"
                                onChange={event => setInput(event.target.value)}
                                placeholder="Ask anything about your recruitment data..."
                                className="max-h-[140px] min-h-12 w-full resize-none bg-transparent px-2 py-2 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
                                onKeyDown={event => {

                                    if (
                                        event.key === "Enter" &&
                                        !event.shiftKey &&
                                        !event.nativeEvent.isComposing
                                    ) {

                                        event.preventDefault();
                                        sendMessage();

                                    }

                                }}
                            />

                            <div className="flex items-center justify-between gap-3">

                                <div className="flex items-center gap-2 px-2 text-xs text-slate-400">

                                    <Sparkles
                                        size={15}
                                        className="text-indigo-500"
                                    />

                                    <span className="hidden sm:inline">
                                        Powered by Groq
                                    </span>

                                </div>

                                <div className="flex items-center gap-3">

                                    <span className="hidden text-[11px] text-slate-400 sm:inline">
                                        {input.length}/2000
                                    </span>

                                    <button
                                        type="submit"
                                        aria-label="Send message"
                                        disabled={!input.trim() || loading}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                                    >

                                        {loading ? (
                                            <Loader2
                                                size={19}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Send size={19} />
                                        )}

                                    </button>

                                </div>

                            </div>

                        </form>

                        <p className="mt-3 text-center text-[11px] leading-4 text-slate-400">

                            AI-generated responses may contain errors.
                            Verify important information using the sources.

                        </p>

                    </div>

                </div>

            </section>

        </div>
    );
}
