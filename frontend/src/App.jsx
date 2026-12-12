import Candidates from "./pages/Candidates";
import Jobs from "./pages/Jobs";
import ImportCSV from "./pages/ImportCSV";
import Assistant from "./pages/Assistant";
import Documents from "./pages/Documents";
import AuditLogs from "./pages/AuditLogs";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

function Placeholder({ title }) {
  return (
    <div>
      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <p className="mt-3 text-slate-500">
        This module will be implemented soon.
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route element={<ProtectedRoute />}>

            <Route element={<DashboardLayout />}>

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              <Route
                path="/candidates"
                element={<Candidates />}
              />

              <Route
                path="/jobs"
                element={<Jobs />}
              />

              <Route
                path="/assistant"
                element={<Assistant />}
              />

              <Route
                path="/documents"
                element={<Documents />}
              />

              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                 <Route path="/audit" element={<AuditLogs />} />
                  </Route>

                  <Route element={<ProtectedRoute allowedRoles={["admin", "recruiter"]} />}>
                   <Route path="/import" element={<ImportCSV />} />
                    </Route>

            </Route>

          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
