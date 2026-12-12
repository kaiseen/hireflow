
import { useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    Bot,
    UserRound,
    Copy,
    Check,
    Database,
    ChevronDown,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import ActionCard from "./ActionCard";
import SourceCard from "./SourceCard";

export default function ChatMessage({ message, index }) {

    const [copied, setCopied] = useState(false);
    const [showSources, setShowSources] = useState(false);

    const isUser = message.role === "user";
    const sources = message.sources || [];
    const prefix = `message-${index}`;

    const copyMessage = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const openSource = id => {
        setShowSources(true);

        requestAnimationFrame(() => {
            const element = document.getElementById(
                `${prefix}-${id}`
            );

            if (element) {
                element.open = true;

                element.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            }
        });
    };

    const markdown = message.content.replace(
        /\[(S\d+)\](?!\()/g,
        (match, id) =>
            sources.some(source => source.id === id)
                ? `[${id}](#${prefix}-${id})`
                : match
    );

    if (isUser) {
        return (
            <div className="flex items-start justify-end gap-3">

                <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-indigo-600 px-5 py-3.5 text-sm leading-7 text-white shadow-sm">
                    {message.content}
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-600">
                    <UserRound size={19} />
                </div>

            </div>
        );
    }

    return (
        <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Bot size={23} />
            </div>

            <div className="min-w-0 flex-1 space-y-3">

                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">
                        HireFlow AI
                    </span>
                    <span className="text-xs text-slate-400">
                        Assistant
                    </span>
                </div>

                {/* Tool execution details */}

                {message.toolTrace?.length > 0 && (
                    <details className="group rounded-xl border border-slate-200 bg-slate-50">

                        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-xs font-medium text-slate-600 [&::-webkit-details-marker]:hidden">

                            <Database size={15} className="text-indigo-500" />

                            <span className="flex-1">
                                {message.toolTrace.length} tools executed
                            </span>

                            <ChevronDown
                                size={15}
                                className="transition-transform group-open:rotate-180"
                            />

                        </summary>

                        <div className="space-y-2 border-t border-slate-200 p-3">

                            {message.toolTrace.map((tool, i) => (
                                <div
                                    key={i}
                                    className="flex flex-wrap items-center gap-2 rounded-lg bg-white p-3 text-xs"
                                >
                                    {tool.success ? (
                                        <CheckCircle2
                                            size={16}
                                            className="text-emerald-500"
                                        />
                                    ) : (
                                        <AlertCircle
                                            size={16}
                                            className="text-red-500"
                                        />
                                    )}

                                    <span className="flex-1 font-mono break-all text-slate-700">
                                        {tool.tool}
                                    </span>

                                    <span className="text-slate-500">
                                        {tool.success
                                            ? `${tool.returned ?? 0} results`
                                            : "Failed"}
                                    </span>
                                </div>
                            ))}

                        </div>
                    </details>
                )}

                {/* Markdown response */}

                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-700 shadow-sm">

                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            p: ({ children }) => (
                                <p className="mb-3 last:mb-0 break-words">
                                    {children}
                                </p>
                            ),

                            h1: ({ children }) => (
                                <h1 className="mb-3 text-xl font-bold text-slate-900">
                                    {children}
                                </h1>
                            ),

                            h2: ({ children }) => (
                                <h2 className="mb-3 mt-4 text-lg font-semibold text-slate-900">
                                    {children}
                                </h2>
                            ),

                            h3: ({ children }) => (
                                <h3 className="mb-2 mt-3 font-semibold text-slate-900">
                                    {children}
                                </h3>
                            ),

                            strong: ({ children }) => (
                                <strong className="font-semibold text-slate-900">
                                    {children}
                                </strong>
                            ),

                            ul: ({ children }) => (
                                <ul className="my-3 list-disc space-y-1 pl-5">
                                    {children}
                                </ul>
                            ),

                            ol: ({ children }) => (
                                <ol className="my-3 list-decimal space-y-1 pl-5">
                                    {children}
                                </ol>
                            ),

                            table: ({ children }) => (
                                <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
                                    <table className="w-full border-collapse text-left text-sm">
                                        {children}
                                    </table>
                                </div>
                            ),

                            th: ({ children }) => (
                                <th className="bg-slate-50 p-3 font-semibold text-slate-800">
                                    {children}
                                </th>
                            ),

                            td: ({ children }) => (
                                <td className="border-t border-slate-200 p-3">
                                    {children}
                                </td>
                            ),

                            pre: ({ children }) => (
                                <pre className="my-3 overflow-x-auto rounded-lg bg-slate-900 p-4 text-slate-100">
                                    {children}
                                </pre>
                            ),

                            a: ({ href, children }) => {

                                if (href?.startsWith(`#${prefix}-`)) {
                                    const id = href.slice(prefix.length + 2);

                                    if (sources.some(source => source.id === id)) {
                                        return (
                                            <button
                                                type="button"
                                                onClick={() => openSource(id)}
                                                className="mx-0.5 inline-flex rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
                                            >
                                                {children}
                                            </button>
                                        );
                                    }
                                }

                                return <span>{children}</span>;
                            }
                        }}
                    >
                        {markdown}
                    </ReactMarkdown>

                </div>

                {/* Human approval cards */}

                {sources
                    .filter(source => source.type === "action")
                    .map(source => (
                        <ActionCard
                            key={source.recordId}
                            action={source.data}
                        />
                    ))}

                {/* Sources */}

                {sources.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white">

                        <button
                            type="button"
                            aria-expanded={showSources}
                            onClick={() => setShowSources(value => !value)}
                            className="flex w-full items-center gap-2 p-3.5 text-left"
                        >

                            <Database
                                size={16}
                                className="text-indigo-500"
                            />

                            <span className="flex-1 text-sm font-medium text-slate-700">
                                Sources ({sources.length})
                            </span>

                            <ChevronDown
                                size={16}
                                className={`text-slate-400 transition-transform ${showSources ? "rotate-180" : ""
                                    }`}
                            />

                        </button>

                        <div
                            hidden={!showSources}
                            className="space-y-2 border-t border-slate-100 p-3"
                        >
                            {sources.map(source => (
                                <SourceCard
                                    key={source.id}
                                    source={source}
                                    prefix={prefix}
                                />
                            ))}
                        </div>

                    </div>
                )}

                {/* Copy response */}

                <button
                    type="button"
                    onClick={copyMessage}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                    {copied ? (
                        <Check size={14} className="text-emerald-500" />
                    ) : (
                        <Copy size={14} />
                    )}

                    {copied ? "Copied" : "Copy response"}
                </button>

            </div>
        </div>
    );
}
