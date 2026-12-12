
import {
    LayoutDashboard,
    Users,
    Briefcase,
    Upload,
    FileText,
    Bot,
    LogOut,
    ShieldCheck,
    Sparkles,
    ChevronRight
} from "lucide-react";

import {
    NavLink,
    Outlet,
    useNavigate,
    useLocation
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
    const location = useLocation();

    const isAssistant =
        location.pathname === "/assistant";

    const visibleMenu = menu.filter(item =>
        item.roles.includes(user?.role)
    );

    const currentPage = visibleMenu.find(
        item => item.path === location.pathname
    )?.name || "Dashboard";

    const handleLogout = () => {

        logout();

        navigate("/login", {
            replace: true
        });

    };

    return (

        <div className="flex h-dvh overflow-hidden bg-slate-100">

            {/* Sidebar */}

            <aside className="flex w-[72px] shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-white transition-all duration-300 md:w-64">

                {/* Brand */}

                <div className="flex shrink-0 items-center justify-center gap-3 border-b border-slate-800 px-3 py-5 md:justify-start md:px-5">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-950">

                        <Sparkles size={23} />

                    </div>

                    <div className="hidden min-w-0 md:block">

                        <h1 className="text-xl font-bold tracking-tight text-white">

                            HireFlow
                            <span className="text-indigo-400">
                                {" "}AI
                            </span>

                        </h1>

                        <p className="text-[10px] uppercase tracking-widest text-slate-500">
                            Recruitment Platform
                        </p>

                    </div>

                </div>

                {/* Navigation */}

                <nav
                    aria-label="Main navigation"
                    className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-2 py-5 md:px-3"
                >

                    <p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500 md:block">

                        Workspace

                    </p>

                    {visibleMenu.map(item => (

                        <NavLink
                            key={item.path}
                            to={item.path}
                            aria-label={item.name}
                            title={item.name}
                            className={({ isActive }) =>
                                `group relative flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 md:justify-start ${isActive
                                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/30"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >

                            {({ isActive }) => (

                                <>

                                    <item.icon
                                        size={20}
                                        strokeWidth={1.8}
                                        className="shrink-0"
                                    />

                                    <span className="hidden flex-1 md:inline">

                                        {item.name}

                                    </span>

                                    {isActive && (

                                        <ChevronRight
                                            size={15}
                                            className="hidden text-indigo-200 md:block"
                                        />

                                    )}

                                </>

                            )}

                        </NavLink>

                    ))}

                </nav>

                {/* Sidebar footer */}

                <div className="shrink-0 border-t border-slate-800 p-2 md:p-3">

                    <div className="mb-3 hidden rounded-xl border border-slate-700/60 bg-slate-800/60 p-3 md:block">

                        <div className="flex items-center gap-2">

                            <ShieldCheck
                                size={16}
                                className="text-indigo-400"
                            />

                            <p className="text-xs font-semibold text-slate-200">

                                Human-controlled AI

                            </p>

                        </div>

                        <p className="mt-2 text-[11px] leading-5 text-slate-400">

                            AI-proposed changes require explicit approval.

                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Logout"
                        title="Logout"
                        className="flex w-full items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 md:justify-start"
                    >

                        <LogOut
                            size={20}
                            className="shrink-0"
                        />

                        <span className="hidden md:inline">

                            Logout

                        </span>

                    </button>

                </div>

            </aside>

            {/* Main workspace */}

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">

                {/* Fixed header */}

                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">

                    {/* Breadcrumb */}

                    <div className="flex min-w-0 items-center gap-2">

                        <span className="hidden text-sm text-slate-400 lg:inline">

                            Workspace

                        </span>

                        <ChevronRight
                            size={16}
                            className="hidden shrink-0 text-slate-300 lg:block"
                        />

                        <h2 className="truncate text-sm font-semibold text-slate-800 sm:text-base">

                            {currentPage}

                        </h2>

                    </div>

                    {/* User profile */}

                    <div className="flex shrink-0 items-center gap-3">

                        <div className="hidden text-right sm:block">

                            <p className="max-w-[180px] truncate text-sm font-semibold text-slate-800">

                                {user?.name || "User"}

                            </p>

                            <p className="mt-0.5 text-xs capitalize text-slate-500">

                                {user?.role}

                            </p>

                        </div>

                        <div
                            title={user?.name}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 font-semibold text-indigo-600"
                        >

                            {user?.name?.charAt(0).toUpperCase() || "U"}

                        </div>

                    </div>

                </header>

                {/* Page content */}

                <main
                    className={`min-h-0 min-w-0 flex-1 p-3 sm:p-5 lg:p-6 ${isAssistant
                            ? "overflow-hidden"
                            : "overflow-y-auto"
                        }`}
                >

                    <Outlet />

                </main>

            </div>

        </div>

    );
}

export default DashboardLayout;
