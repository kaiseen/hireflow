
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await register(form);
            navigate("/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">

            <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-xl">

                <h1 className="text-3xl font-bold text-indigo-600">
                    HireFlow AI
                </h1>

                <p className="text-slate-500 mt-2 mb-6">
                    Create your account
                </p>

                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >

                    {["name", "email", "password"].map((field) => (
                        <div key={field}>

                            <label className="block capitalize mb-2 text-sm font-medium">
                                {field}
                            </label>

                            <input
                                name={field}
                                type={
                                    field === "password"
                                        ? "password"
                                        : field === "email"
                                            ? "email"
                                            : "text"
                                }
                                value={form[field]}
                                onChange={handleChange}
                                required
                                minLength={
                                    field === "password" ? 8 : undefined
                                }
                                placeholder={`Enter ${field}`}
                                className="w-full border border-slate-300 rounded-lg p-3"
                            />

                        </div>
                    ))}

                    <button
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white p-3 rounded-lg disabled:opacity-50"
                    >
                        {loading ? "Creating account..." : "Register"}
                    </button>

                </form>

                <p className="text-center mt-6 text-sm">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="text-indigo-600"
                    >
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;
