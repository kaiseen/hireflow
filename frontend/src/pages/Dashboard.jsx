
import {
    Users,
    Briefcase,
    Calendar,
    UserCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();

    const stats = [
        {
            title: "Total Candidates",
            value: "—",
            icon: Users
        },
        {
            title: "Open Jobs",
            value: "—",
            icon: Briefcase
        },
        {
            title: "Interviews",
            value: "—",
            icon: Calendar
        },
        {
            title: "Hired",
            value: "—",
            icon: UserCheck
        }
    ];

    return (
        <div>

            <h1 className="text-3xl font-bold text-slate-900">
                Welcome, {user?.name}
            </h1>

            <p className="text-slate-500 mt-2">
                Manage your recruitment pipeline in one place.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

                {stats.map((item) => (
                    <div
                        key={item.title}
                        className="bg-white p-5 rounded-xl border border-slate-200"
                    >

                        <div className="flex justify-between items-center">

                            <p className="text-slate-500 text-sm">
                                {item.title}
                            </p>

                            <item.icon
                                size={22}
                                className="text-indigo-600"
                            />

                        </div>

                        <h2 className="text-3xl font-bold mt-4">
                            {item.value}
                        </h2>

                    </div>
                ))}

            </div>

            <div className="bg-white rounded-xl border border-slate-200 mt-8 p-6">

                <h2 className="text-xl font-semibold">
                    Hiring Pipeline
                </h2>

                <p className="text-slate-500 mt-4">
                    Candidate statistics will appear here
                    after connecting the recruitment APIs.
                </p>

            </div>

        </div>
    );
}

export default Dashboard;
