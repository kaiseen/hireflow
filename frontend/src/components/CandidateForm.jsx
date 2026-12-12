
import { useState } from "react";

const inputClass =
    "w-full border border-slate-300 rounded-lg p-3";

function CandidateForm({
    candidate,
    jobs,
    onSubmit,
    onCancel,
    loading
}) {

    const [form, setForm] = useState({
        name: candidate?.name || "",
        email: candidate?.email || "",
        phone: candidate?.phone || "",
        skills: candidate?.skills?.join(", ") || "",
        experience: candidate?.experience ?? "",
        noticePeriod: candidate?.noticePeriod ?? "",
        currentJob:
            candidate?.currentJob?._id ||
            candidate?.currentJob ||
            "",
        availabilityDate:
            candidate?.availabilityDate?.slice(0, 10) || ""
    });

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const data = {
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),

            skills: [
                ...new Set(
                    form.skills
                        .split(",")
                        .map(skill => skill.trim())
                        .filter(Boolean)
                )
            ],

            noticePeriod:
                form.noticePeriod === ""
                    ? null
                    : Number(form.noticePeriod),

            currentJob: form.currentJob || null,

            availabilityDate:
                form.availabilityDate
                    ? new Date(form.availabilityDate).toISOString()
                    : null
        };

        data.experience =
            form.experience === ""
                ? null
                : Number(form.experience);

        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Full Name
                    </label>

                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        minLength={2}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Email
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Phone
                    </label>

                    <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Experience (Years)
                    </label>

                    <input
                        type="number"
                        name="experience"
                        min="0"
                        max="60"
                        step="0.5"
                        value={form.experience}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Notice Period (Days)
                    </label>

                    <input
                        type="number"
                        name="noticePeriod"
                        min="0"
                        max="365"
                        value={form.noticePeriod}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium">
                        Availability Date
                    </label>

                    <input
                        type="date"
                        name="availabilityDate"
                        value={form.availabilityDate}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

            </div>

            <div>
                <label className="block mb-2 text-sm font-medium">
                    Skills
                </label>

                <input
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    placeholder="React, Node.js, MongoDB"
                    className={inputClass}
                />

                <p className="text-xs text-slate-500 mt-1">
                    Separate skills using commas.
                </p>
            </div>

            <div>
                <label className="block mb-2 text-sm font-medium">
                    Assign Job
                </label>

                <select
                    name="currentJob"
                    value={form.currentJob}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="">Unassigned</option>

                    {jobs.map(job => (
                        <option key={job._id} value={job._id}>
                            {job.title}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex justify-end gap-3 pt-4">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="border px-5 py-2 rounded-lg"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-indigo-600 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                >
                    {loading
                        ? "Saving..."
                        : candidate
                            ? "Update Candidate"
                            : "Create Candidate"}
                </button>

            </div>

        </form>
    );
}

export default CandidateForm;