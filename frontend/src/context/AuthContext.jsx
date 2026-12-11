
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore session when page refreshes
    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/me");

                setUser(response.data.user);

            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                }

                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    // Login
    const login = async (credentials) => {
        const response = await api.post(
            "/auth/login",
            credentials
        );

        localStorage.setItem(
            "token",
            response.data.token
        );

        setUser(response.data.user);

        return response.data;
    };

    // Register
    const register = async (userData) => {
        const response = await api.post(
            "/auth/register",
            userData
        );

        localStorage.setItem(
            "token",
            response.data.token
        );

        setUser(response.data.user);

        return response.data;
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
};
