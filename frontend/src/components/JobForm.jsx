
import { useState } from "react";

const inputClass =
    "w-full border border-slate-300 rounded-lg p-3";

function JobForm({ job, onSubmit, onCancel, loading }) {

    const [form, setForm] = useState({
        title: job?.title || "",
        department: job?.department || "",
        description: job?.description || "",
        requiredSkills: job?.requiredSkills?.join(", ") || "",
        experienceRequired: job?.experienceRequired ?? 0,
        location: job?.location || "Remote",
        status: job?.status || "Open"
    });

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit({
            ...form,

            experienceRequired:
                Number(form.experienceRequired),

            requiredSkills: [
                ...new Set(
                    form.requiredSkills
                        .split(",")
                        .map(skill => skill.trim())
                        .filter(Boolean)
                )
            ]
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {[
                    ["title", "Job Title"],
                    ["department", "Department"],
                    ["location", "Location"]
                ].map(([name, label]) => (

                    <div key={name}>

                        <label className="block mb-2 text-sm font-medium">
                            {label}
                        </label>

                        <input
                            name={name}
                            value={form[name]}
                            onChange={handleChange}
                            required
                            className={inputClass}
                        />

                    </div>

                ))}

                <div>

                    <label className="block mb-2 text-sm font-medium">
                        Experience Required
                    </label>

                    <input
                        type="number"
                        name="experienceRequired"
                        min="0"
                        max="60"
                        step="0.5"
                        required
                        value={form.experienceRequired}
                        onChange={handleChange}
                        className={inputClass}
                    />

                </div>

            </div>

            <div>

                <label className="block mb-2 text-sm font-medium">
                    Required Skills
                </label>

                <input
                    name="requiredSkills"
                    value={form.requiredSkills}
                    onChange={handleChange}
                    placeholder="React, Node.js, MongoDB"
                    className={inputClass}
                />

            </div>

            <div>

                <label className="block mb-2 text-sm font-medium">
                    Description
                </label>

                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    minLength={10}
                    rows={5}
                    className={inputClass}
                />

            </div>

            <div>

                <label className="block mb-2 text-sm font-medium">
                    Job Status
                </label>

                <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option>Open</option>
                    <option>Closed</option>
                    <option>On Hold</option>
                </select>

            </div>

            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="border rounded-lg px-5 py-2"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-indigo-600 text-white rounded-lg px-5 py-2 disabled:opacity-50"
                >
                    {loading
                        ? "Saving..."
                        : job
                            ? "Update Job"
                            : "Create Job"}
                </button>

            </div>

        </form>
    );
}

export default JobForm;