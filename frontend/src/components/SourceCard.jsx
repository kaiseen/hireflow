
import {
    UserRound,
    Briefcase,
    FileText,
    Database,
    ShieldCheck,
    ChevronDown
} from "lucide-react";

const sourceIcons = {
    candidate: UserRound,
    job: Briefcase,
    document: FileText,
    statistics: Database,
    query: Database,
    action: ShieldCheck
};

function Field({ label, value }) {
    return (
        <div className="min-w-0">
            <p className="text-xs text-slate-500">
                {label}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800 break-words">
                {value ?? "Unknown"}
            </p>
        </div>
    );
}

function Tags({ items = [] }) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {items.map(item => (
                <span
                    key={item}
                    className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                >
                    {item}
                </span>
            ))}
        </div>
    );
}

export default function SourceCard({ source, prefix }) {
    const Icon = sourceIcons[source.type] || Database;
    const data = source.data || {};

    return (
        <details
            id={`${prefix}-${source.id}`}
            className="group rounded-xl border border-slate-200 bg-white transition hover:border-indigo-200"
        >
            <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 [&::-webkit-details-marker]:hidden">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                        {source.title}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-slate-500">
                        {source.type}
                    </p>
                </div>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                    {source.id}
                </span>

                <ChevronDown
                    size={16}
                    className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                />

            </summary>

            <div className="space-y-4 border-t border-slate-100 p-4">

                {source.type === "candidate" ? (
                    <>
                        <div className="grid grid-cols-2 gap-4">

                            <Field
                                label="Experience"
                                value={
                                    data.experience != null
                                        ? `${data.experience} years`
                                        : "Unknown"
                                }
                            />

                            <Field
                                label="Notice period"
                                value={
                                    data.noticePeriod === 0
                                        ? "Immediate"
                                        : data.noticePeriod != null
                                            ? `${data.noticePeriod} days`
                                            : "Unknown"
                                }
                            />

                            <Field
                                label="Hiring stage"
                                value={data.stage}
                            />

                            <Field
                                label="Assigned job"
                                value={data.job || "Not assigned"}
                            />

                            <Field
                                label="Availability"
                                value={
                                    data.availabilityDate
                                        ? new Date(data.availabilityDate)
                                            .toLocaleDateString()
                                        : "Unknown"
                                }
                            />

                        </div>

                        <div>
                            <p className="mb-2 text-xs text-slate-500">
                                Technical skills
                            </p>
                            <Tags items={data.skills || []} />
                        </div>
                    </>
                ) : source.type === "job" ? (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Department" value={data.department} />
                            <Field label="Status" value={data.status} />
                            <Field label="Location" value={data.location} />
                            <Field
                                label="Required experience"
                                value={
                                    data.experienceRequired != null
                                        ? `${data.experienceRequired} years`
                                        : "Unknown"
                                }
                            />
                        </div>

                        <Tags items={data.requiredSkills || []} />
                    </>
                ) : source.type === "document" ? (
                    <div className="rounded-lg bg-slate-50 p-4">

                        <p className="break-all text-xs font-semibold text-indigo-600">
                            {data.fileName}

                            {data.page != null
                                ? ` · Page ${data.page}`
                                : data.chunkIndex != null
                                    ? ` · Chunk ${data.chunkIndex + 1}`
                                    : ""}
                        </p>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                            {data.excerpt}
                        </p>

                    </div>
                ) : source.type === "query" ? (
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Total matches" value={data.total} />
                        <Field label="Returned records" value={data.returned} />
                        <Field
                            label="Results truncated"
                            value={data.truncated ? "Yes" : "No"}
                        />
                    </div>
                ) : source.type === "action" ? (
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Candidate" value={data.candidateName} />
                        <Field label="Previous stage" value={data.currentStage} />
                        <Field label="Proposed stage" value={data.proposedStage} />
                        <Field label="Status at proposal" value={data.status} />
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {Object.entries(data).map(([key, value]) => (
                            <Field
                                key={key}
                                label={key
                                    .replace(/([A-Z])/g, " $1")
                                    .replace(/^./, c => c.toUpperCase())}
                                value={
                                    typeof value === "object" && value !== null
                                        ? Object.entries(value)
                                            .map(([k, v]) => `${k}: ${v}`)
                                            .join(" · ")
                                        : String(value ?? "Unknown")
                                }
                            />
                        ))}
                    </div>
                )}

                {source.recordId && (
                    <p className="break-all border-t border-slate-100 pt-3 font-mono text-[10px] text-slate-400">
                        ID: {source.recordId}
                    </p>
                )}

            </div>
        </details>
    );
}
