
import {
    LayoutDashboard,
    Users,
    Briefcase,
    Upload,
    FileText,
    Bot,
    LogOut,
    ShieldCheck
} from "lucide-react";

import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const menu = [
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "recruiter", "viewer"]
    },
    {
        name: "Candidates",
        path: "/candidates",
        icon: Users,
        roles: ["admin", "recruiter", "viewer"]
    },
    {
        name: "Jobs",
        path: "/jobs",
        icon: Briefcase,
        roles: ["admin", "recruiter", "viewer"]
    },
    {
        name: "Import CSV",
        path: "/import",
        icon: Upload,
        roles: ["admin", "recruiter"]
    },
    {
        name: "Documents",
        path: "/documents",
        icon: FileText,
        roles: ["admin", "recruiter", "viewer"]
    },
    {
        name: "AI Assistant",
        path: "/assistant",
        icon: Bot,
        roles: ["admin", "recruiter", "viewer"]
    },
    {
        name: "Audit Logs",
        path: "/audit",
        icon: ShieldCheck,
        roles: ["admin"]
    }
];

function DashboardLayout() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Filter sidebar menu according to user role
    const visibleMenu = menu.filter(item =>
        item.roles.includes(user?.role)
    );

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen flex bg-slate-100">

            {/* Sidebar */}
            <aside className="w-64 shrink-0 bg-slate-900 text-white flex flex-col">

                <h1 className="text-2xl font-bold text-indigo-400 p-6">
                    HireFlow AI
                </h1>

                <nav className="flex-1 px-3 space-y-2">

                    {visibleMenu.map(item => (

                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 p-3 rounded-lg ${isActive
                                    ? "bg-indigo-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800"
                                }`
                            }
                        >
                            <item.icon size={20} />
                            {item.name}
                        </NavLink>

                    ))}

                </nav>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 p-4 hover:bg-slate-800"
                >
                    <LogOut size={20} />
                    Logout
                </button>

            </aside>

            {/* Main content */}
            <div className="flex-1 min-w-0">

                <header className="bg-white border-b border-slate-200 p-5 flex justify-between items-center">

                    <h2 className="font-semibold">
                        Recruitment Workspace
                    </h2>

                    <div className="flex items-center gap-3">

                        <div className="text-right">

                            <p className="font-medium">
                                {user?.name}
                            </p>

                            <p className="text-xs text-slate-500 capitalize">
                                {user?.role}
                            </p>

                        </div>

                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">

                            {user?.name?.charAt(0).toUpperCase() || "U"}

                        </div>

                    </div>

                </header>

                <main className="p-6">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default DashboardLayout;
