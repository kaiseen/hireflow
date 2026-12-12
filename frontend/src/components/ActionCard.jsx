
import { useState } from "react";

import {
    ShieldCheck,
    ArrowRight,
    CheckCircle,
    XCircle
} from "lucide-react";

import api from "../services/api";

import {
    useAuth
} from "../context/AuthContext";

export default function ActionCard({ action }) {

    const { user } = useAuth();

    const [status, setStatus] = useState(
        action.status || "pending"
    );

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const canResolve = [
        "admin",
        "recruiter"
    ].includes(user?.role);

    const resolve = async decision => {

        if (
            loading ||
            status !== "pending" ||
            !canResolve
        ) return;

        const confirmed = window.confirm(
            decision === "approve"
                ? `Change ${action.candidateName}'s stage to ${action.proposedStage}?`
                : "Reject this proposed action?"
        );

        if (!confirmed) return;

        setLoading(true);
        setMessage("");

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

            setMessage(
                data?.message ||
                "Unable to resolve action. Check its status before retrying."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="border border-slate-200 bg-white rounded-xl p-5 mt-4">

            <div className="flex justify-between items-center">

                <div className="flex gap-2 items-center">

                    <ShieldCheck
                        size={22}
                        className="text-indigo-600"
                    />

                    <h3 className="font-semibold">
                        Proposed Action
                    </h3>

                </div>

                <span className="bg-slate-100 rounded-full px-3 py-1 text-xs capitalize">
                    {status}
                </span>

            </div>

            <p className="text-sm text-slate-500 mt-4">
                Candidate
            </p>

            <h4 className="font-semibold text-lg">
                {action.candidateName}
            </h4>

            <div className="flex items-center gap-3 mt-4">

                <div className="flex-1 bg-slate-100 rounded-lg p-3">

                    <p className="text-xs text-slate-500">
                        Current stage at proposal
                    </p>

                    <p className="font-medium mt-1">
                        {action.currentStage}
                    </p>

                </div>

                <ArrowRight className="text-slate-400" />

                <div className="flex-1 bg-indigo-50 rounded-lg p-3">

                    <p className="text-xs text-indigo-500">
                        Proposed stage
                    </p>

                    <p className="font-medium text-indigo-700 mt-1">
                        {action.proposedStage}
                    </p>

                </div>

            </div>

            {status === "pending" && (

                <>

                    <p className="text-sm text-slate-500 mt-4">
                        This proposal has not modified the candidate.
                    </p>

                    {action.expiresAt && (

                        <p className="text-xs text-slate-400 mt-2">
                            Expires: {
                                new Date(
                                    action.expiresAt
                                ).toLocaleTimeString()
                            }
                        </p>

                    )}

                    {canResolve && (

                        <div className="flex gap-3 mt-4">

                            <button
                                disabled={loading}
                                onClick={() => resolve("approve")}
                                className="flex-1 flex justify-center items-center gap-2 bg-green-600 text-white p-3 rounded-lg disabled:opacity-50"
                            >
                                <CheckCircle size={18} />

                                {loading
                                    ? "Processing..."
                                    : "Approve"}
                            </button>

                            <button
                                disabled={loading}
                                onClick={() => resolve("reject")}
                                className="flex-1 flex justify-center items-center gap-2 border p-3 rounded-lg disabled:opacity-50"
                            >
                                <XCircle size={18} />
                                Reject
                            </button>

                        </div>

                    )}

                </>

            )}

            {status === "approved" && (

                <p className="text-green-600 text-sm mt-4">
                    Action approved and candidate updated.
                </p>

            )}

            {status === "rejected" && (

                <p className="text-slate-600 text-sm mt-4">
                    Action rejected. No change was executed.
                </p>

            )}

            {message && (

                <p
                    role="status"
                    className="text-sm text-slate-600 mt-3"
                >
                    {message}
                </p>

            )}

        </div>
    );
}
