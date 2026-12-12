
import { useState, useRef, useEffect } from "react";

import {
    ShieldCheck,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Clock3,
    Loader2,
    AlertTriangle,
    UserRound
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-slate-100 text-slate-600",
    expired: "bg-red-50 text-red-600",
    failed: "bg-red-50 text-red-600"
};

export default function ActionCard({ action }) {

    const { user } = useAuth();

    const actionKey = `hireflow_action_${action.actionId}`;

    const [status, setStatus] = useState(() => {
        return (
            sessionStorage.getItem(actionKey) ||
            action.status ||
            "pending"
        );
    });

    useEffect(() => {
        sessionStorage.setItem(actionKey, status);
    }, [status, actionKey]);

    const [loading, setLoading] = useState(null);
    const [message, setMessage] = useState("");
    const [hasError, setHasError] = useState(false);

    const resolving = useRef(false);

    const canResolve = ["admin", "recruiter"]
        .includes(user?.role);

    const resolve = async decision => {

        if (
            resolving.current ||
            status !== "pending" ||
            !canResolve
        ) return;

        const confirmed = window.confirm(
            decision === "approve"
                ? `Change ${action.candidateName}'s stage from ${action.currentStage} to ${action.proposedStage}?`
                : "Reject this proposed action?"
        );

        if (!confirmed) return;

        resolving.current = true;
        setLoading(decision);
        setMessage("");
        setHasError(false);

        try {

            const response = await api.post(
                `/actions/${action.actionId}/${decision}`
            );

            setStatus(response.data.data.status);
            setMessage(response.data.message);

        } catch (error) {

            const data = error.response?.data;

            if (data?.data?.status) {
                setStatus(data.data.status);
            }

            setHasError(true);

            setMessage(
                data?.message ||
                "Unable to resolve action. Check its status before retrying."
            );

        } finally {

            resolving.current = false;
            setLoading(null);

        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">

            {/* Header */}

            <div className="flex items-center gap-3 border-b border-indigo-100 bg-indigo-50/70 p-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                    <ShieldCheck size={22} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">
                        Action proposal
                    </h3>

                    <p className="text-xs text-slate-500">
                        Human approval required
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[status] || statusStyles.pending
                        }`}
                >
                    {status}
                </span>

            </div>

            <div className="space-y-5 p-5">

                {/* Candidate */}

                <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        <UserRound size={22} />
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Candidate
                        </p>

                        <h4 className="font-semibold text-slate-900">
                            {action.candidateName}
                        </h4>
                    </div>

                </div>

                {/* Stage transition */}

                <div className="flex items-center gap-3">

                    <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4">

                        <p className="text-xs text-slate-500">
                            Previous stage
                        </p>

                        <p className="mt-1 break-words font-semibold text-slate-700">
                            {action.currentStage}
                        </p>

                    </div>

                    <ArrowRight
                        size={20}
                        className="shrink-0 text-slate-400"
                    />

                    <div className="min-w-0 flex-1 rounded-xl border border-indigo-100 bg-indigo-50 p-4">

                        <p className="text-xs text-indigo-500">
                            Proposed stage
                        </p>

                        <p className="mt-1 break-words font-semibold text-indigo-700">
                            {action.proposedStage}
                        </p>

                    </div>

                </div>

                {status === "pending" && (
                    <>
                        <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">

                            <AlertTriangle
                                size={17}
                                className="mt-0.5 shrink-0"
                            />

                            <span>
                                This proposal has not modified the candidate.
                                Review the details before approving.
                            </span>

                        </div>

                        {action.expiresAt && (
                            <div className="flex items-center gap-2 text-xs text-slate-500">

                                <Clock3 size={14} />

                                Expires:{" "}
                                {new Date(action.expiresAt)
                                    .toLocaleString()}

                            </div>
                        )}

                        {canResolve ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                                <button
                                    type="button"
                                    disabled={Boolean(loading)}
                                    onClick={() => resolve("approve")}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {loading === "approve" ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <CheckCircle2 size={18} />
                                    )}

                                    {loading === "approve"
                                        ? "Approving..."
                                        : "Approve change"}
                                </button>

                                <button
                                    type="button"
                                    disabled={Boolean(loading)}
                                    onClick={() => resolve("reject")}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                >
                                    {loading === "reject" ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <XCircle size={18} />
                                    )}

                                    {loading === "reject"
                                        ? "Rejecting..."
                                        : "Reject"}
                                </button>

                            </div>
                        ) : (
                            <p className="text-xs text-slate-500">
                                You do not have permission to resolve this action.
                            </p>
                        )}
                    </>
                )}

                {status === "approved" && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">

                        <CheckCircle2 size={18} />

                        Action approved and candidate updated.

                    </div>
                )}

                {status === "rejected" && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-sm text-slate-600">

                        <XCircle size={18} />

                        Action rejected. No change was executed.

                    </div>
                )}

                {["expired", "failed"].includes(status) && (
                    <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        This action could not be executed.
                        Generate a new proposal if needed.
                    </div>
                )}

                {message && (
                    <p
                        role="status"
                        className={`text-xs ${hasError
                                ? "text-red-600"
                                : "text-slate-500"
                            }`}
                    >
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}
