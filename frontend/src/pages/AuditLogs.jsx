
import { useState, useEffect } from "react";

import {
    ShieldCheck,
    RefreshCw
} from "lucide-react";

import api from "../services/api";

export default function AuditLogs() {

    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLogs = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/audit");

            setLogs(response.data.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to fetch audit logs"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (

        <div>

            <div className="flex justify-between items-center mb-6">

                <div>

                    <h1 className="text-3xl font-bold">
                        Audit Logs
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Track AI proposals and human approvals.
                    </p>

                </div>

                <button
                    onClick={fetchLogs}
                    disabled={loading}
                    className="flex items-center gap-2 border bg-white p-3 rounded-lg"
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>

            </div>

            {error && (

                <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                    {error}
                </div>

            )}

            <div className="bg-white border rounded-xl overflow-x-auto">

                <table className="w-full text-sm text-left">

                    <thead className="bg-slate-50 text-slate-600">

                        <tr>

                            {[
                                "Action",
                                "Performed By",
                                "Previous Stage",
                                "New / Proposed Stage",
                                "Outcome",
                                "Date"
                            ].map(header => (

                                <th
                                    key={header}
                                    className="p-4 whitespace-nowrap"
                                >
                                    {header}
                                </th>

                            ))}

                        </tr>

                    </thead>

                    <tbody>

                        {logs.map(log => (

                            <tr
                                key={log._id}
                                className="border-t border-slate-100"
                            >

                                <td className="p-4">

                                    <div className="flex gap-2 items-center">

                                        <ShieldCheck
                                            size={16}
                                            className="text-indigo-600"
                                        />

                                        {log.action
                                            .replaceAll("_", " ")
                                            .toLowerCase()}

                                    </div>

                                </td>

                                <td className="p-4">
                                    {log.performedBy?.name || "Unknown"}
                                </td>

                                <td className="p-4">
                                    {log.before?.stage || "—"}
                                </td>

                                <td className="p-4">
                                    {log.after?.stage ||
                                        log.after?.proposedStage ||
                                        "—"}
                                </td>

                                <td className="p-4">

                                    <span className={`rounded-full px-3 py-1 text-xs ${log.outcome === "success"
                                            ? "bg-green-100 text-green-700"
                                            : log.outcome === "failed"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-slate-100 text-slate-700"
                                        }`}>
                                        {log.outcome}
                                    </span>

                                </td>

                                <td className="p-4 whitespace-nowrap">
                                    {new Date(
                                        log.createdAt
                                    ).toLocaleString()}
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {loading && (

                    <p className="text-center p-8 text-slate-500">
                        Loading audit logs...
                    </p>

                )}

                {!loading && !logs.length && !error && (

                    <p className="text-center p-8 text-slate-500">
                        No audit logs available.
                    </p>

                )}

            </div>

        </div>
    );
}
