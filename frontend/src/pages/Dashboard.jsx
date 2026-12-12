
import { useEffect, useState } from "react";

import {
    Users,
    Briefcase,
    Calendar,
    UserCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Dashboard() {

    const { user } = useAuth();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        api.get("/dashboard/stats")

            .then(response => {
                if (active) setStats(response.data.data);
            })

            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to load dashboard"
                    );
                }
            })

            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, []);

    const cards = [
        {
            title: "Total Candidates",
            value: stats?.totalCandidates,
            icon: Users
        },
        {
            title: "Open Jobs",
            value: stats?.openJobs,
            icon: Briefcase
        },
        {
            title: "Interviews",
            value: stats?.interviews,
            icon: Calendar
        },
        {
            title: "Hired",
            value: stats?.hired,
            icon: UserCheck
        }
    ];

    const pipeline = stats?.hiringPipeline || [];

    const maxCount = Math.max(
        1,
        ...pipeline.map(item => item.count)
    );

    return (
        <div>

            <h1 className="text-3xl font-bold">
                Welcome, {user?.name}
            </h1>

            <p className="text-slate-500 mt-2">
                Manage your recruitment pipeline.
            </p>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded-lg mt-4">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

                {cards.map(item => (

                    <div
                        key={item.title}
                        className="bg-white p-5 rounded-xl border border-slate-200"
                    >

                        <div className="flex justify-between items-center">

                            <p className="text-sm text-slate-500">
                                {item.title}
                            </p>

                            <item.icon
                                size={24}
                                className="text-indigo-600"
                            />

                        </div>

                        <h2 className="text-3xl font-bold mt-4">
                            {loading ? "..." : item.value ?? "—"}
                        </h2>

                    </div>

                ))}

            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 mt-8">

                <h2 className="text-xl font-semibold mb-6">
                    Hiring Pipeline
                </h2>

                {loading ? (

                    <p>Loading statistics...</p>

                ) : (

                    <div className="space-y-5">

                        {pipeline.map(item => (

                            <div key={item.stage}>

                                <div className="flex justify-between mb-2">

                                    <span className="text-sm font-medium">
                                        {item.stage}
                                    </span>

                                    <span className="text-sm text-slate-600">
                                        {item.count}
                                    </span>

                                </div>

                                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">

                                    <div
                                        className={`h-full rounded-full ${item.stage === "Hired"
                                                ? "bg-green-500"
                                                : item.stage === "Rejected"
                                                    ? "bg-red-500"
                                                    : "bg-indigo-500"
                                            }`}
                                        style={{
                                            width: `${item.count / maxCount * 100}%`
                                        }}
                                    />

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default Dashboard;