
import { useState, useRef, useEffect } from "react";
import ActionCard from "../components/ActionCard";
import {
    Bot,
    Send,
    User,
    Database,
    Loader2,
    Trash2
} from "lucide-react";

import api from "../services/api";

const suggestions = [
    "Find React developers with a notice period of 15 days or less.",
    "Which candidates can join immediately?",
    "Show all open jobs.",
    "Summarize the recruitment pipeline."
];

function Assistant() {

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    const sendMessage = async (question = input) => {

        const text = question.trim();

        if (!text || loading) return;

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
                "Unable to connect to AI assistant"
            );

            setInput(text);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div>

            {/* Header */}

            <div className="flex justify-between items-center mb-5">

                <div>

                    <h1 className="text-3xl font-bold">
                        AI Assistant
                    </h1>

                    <p className="text-slate-500 mt-1">
                        Ask questions about your recruitment data.
                    </p>

                </div>

                <button
                    disabled={loading}
                    onClick={() => {
                        setMessages([]);
                        setError("");
                    }}
                    className="flex items-center gap-2 border bg-white rounded-lg p-3 disabled:opacity-50"
                >
                    <Trash2 size={18} />
                    Clear Chat
                </button>

            </div>

            {/* Chat container */}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                <div className="h-[65vh] overflow-y-auto p-6 space-y-6">

                    {messages.length === 0 && (

                        <div className="max-w-xl mx-auto text-center py-10">

                            <div className="bg-indigo-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto">

                                <Bot
                                    size={42}
                                    className="text-indigo-600"
                                />

                            </div>

                            <h2 className="text-2xl font-bold mt-5">
                                How can I help you?
                            </h2>

                            <p className="text-slate-500 mt-2">
                                Ask about candidates, skills, notice periods,
                                job openings, or hiring statistics.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8">

                                {suggestions.map(question => (

                                    <button
                                        key={question}
                                        onClick={() => sendMessage(question)}
                                        className="border rounded-xl p-4 text-sm text-left hover:bg-indigo-50 hover:border-indigo-300"
                                    >
                                        {question}
                                    </button>

                                ))}

                            </div>

                        </div>

                    )}

                    {messages.map((message, index) => (

                        <div
                            key={index}
                            className={`flex gap-3 ${message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                        >

                            {message.role === "assistant" && (

                                <div className="bg-indigo-100 text-indigo-600 w-9 h-9 shrink-0 rounded-lg flex items-center justify-center">

                                    <Bot size={22} />

                                </div>

                            )}

                            <div className="max-w-[85%] min-w-0">

                                {/* Tool execution trace */}

                                {message.toolTrace?.length > 0 && (

                                    <details className="border rounded-lg mb-3 p-3 bg-slate-50">

                                        <summary className="cursor-pointer text-sm font-medium text-slate-600">
                                            Tools executed ({message.toolTrace.length})
                                        </summary>

                                        <div className="space-y-2 mt-3">

                                            {message.toolTrace.map((tool, i) => (

                                                <div
                                                    key={i}
                                                    className="flex items-center gap-2 text-xs"
                                                >

                                                    <Database
                                                        size={14}
                                                        className={
                                                            tool.success
                                                                ? "text-green-600"
                                                                : "text-red-600"
                                                        }
                                                    />

                                                    <span>{tool.tool}</span>

                                                    <span className="text-slate-500">
                                                        {tool.success
                                                            ? `${tool.returned} results`
                                                            : "Failed"}
                                                    </span>

                                                </div>

                                            ))}

                                        </div>

                                    </details>

                                )}

                                {/* Message text */}

                                <div
                                    className={`p-4 rounded-xl whitespace-pre-wrap break-words ${message.role === "user"
                                            ? "bg-indigo-600 text-white"
                                            : "bg-slate-100 text-slate-800"
                                        }`}
                                >
                                    {message.content}
                                </div>
                                
                                {message.sources
                                    ?.filter(source => source.type === "action")
                                    .map(source => (
                                        <ActionCard
                                            key={source.recordId}
                                            action={source.data}
                                        />
                                    ))}

                                {/* Source citations */}

                                {message.sources?.length > 0 && (

                                    <div className="mt-4 space-y-2">

                                        <p className="text-sm font-semibold text-slate-600">
                                            Sources
                                        </p>

                                        {message.sources.map(source => (

                                            <details
                                                key={source.id}
                                                className="border rounded-lg p-3"
                                            >

                                                <summary className="cursor-pointer text-sm text-indigo-600 font-medium">

                                                    [{source.id}] {source.title}

                                                </summary>

                                                <p className="text-xs text-slate-500 mt-2">
                                                    Source type: {source.type}
                                                </p>

                                                {source.recordId && (

                                                    <p className="text-xs text-slate-500 break-all">
                                                        Record ID: {source.recordId}
                                                    </p>

                                                )}


                                                {source.type === "document" ? (

                                                    <div className="bg-slate-50 p-3 rounded-lg mt-2">

                                                        <p className="text-xs font-medium text-indigo-600">

                                                            {source.data.fileName}

                                                            {source.data.page != null
                                                                ? ` · Page ${source.data.page}`
                                                                : ` · Chunk ${source.data.chunkIndex + 1}`}

                                                        </p>

                                                        <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                                                            {source.data.excerpt}
                                                        </p>

                                                    </div>

                                                ) : (

                                                    <pre className="bg-slate-50 text-xs p-3 rounded-lg mt-2 overflow-x-auto">
                                                        {JSON.stringify(source.data, null, 2)}
                                                    </pre>

                                                )}


                                            </details>

                                        ))}

                                    </div>

                                )}

                            </div>

                            {message.role === "user" && (

                                <div className="bg-slate-200 w-9 h-9 shrink-0 rounded-lg flex items-center justify-center">

                                    <User size={20} />

                                </div>

                            )}

                        </div>

                    ))}

                    {loading && (

                        <div className="flex items-center gap-3 text-slate-500">

                            <Loader2
                                size={20}
                                className="animate-spin text-indigo-600"
                            />

                            Searching recruitment data...

                        </div>

                    )}

                    {error && (

                        <div
                            role="alert"
                            className="bg-red-100 text-red-700 rounded-lg p-3"
                        >
                            {error}
                        </div>

                    )}

                    <div ref={bottomRef} />

                </div>

                {/* Chat input */}

                <form
                    onSubmit={e => {
                        e.preventDefault();
                        sendMessage();
                    }}
                    className="border-t p-4"
                >

                    <div className="flex items-end gap-3">

                        <textarea
                            rows={2}
                            maxLength={2000}
                            value={input}
                            disabled={loading}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Ask about your recruitment data..."
                            className="flex-1 min-w-0 resize-none border border-slate-300 rounded-xl p-3"
                            onKeyDown={e => {
                                if (
                                    e.key === "Enter" &&
                                    !e.shiftKey &&
                                    !e.nativeEvent.isComposing
                                ) {
                                    e.preventDefault();
                                    sendMessage();
                                }
                            }}
                        />

                        <button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="bg-indigo-600 text-white rounded-xl p-4 disabled:opacity-40"
                        >
                            <Send size={22} />
                        </button>

                    </div>

                    <p className="text-xs text-slate-400 mt-2 text-center">
                        AI responses are based on retrieved recruitment data.
                        Verify important information using the sources.
                    </p>

                </form>

            </div>

        </div>
    );
}

export default Assistant;
