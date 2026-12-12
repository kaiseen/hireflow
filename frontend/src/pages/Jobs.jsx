
import { useEffect, useState } from "react";

import {
    Plus,
    Pencil,
    Trash2,
    MapPin,
    Briefcase
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Modal from "../components/Modal";
import JobForm from "../components/JobForm";

import {
    getJobs,
    createJob,
    updateJob,
    deleteJob
} from "../services/jobService";

function Jobs() {

    const { user } = useAuth();

    const canEdit = ["admin", "recruiter"]
        .includes(user?.role);

    const canDelete = user?.role === "admin";

    const [jobs, setJobs] = useState([]);
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingJob, setEditingJob] = useState(null);

    const [refresh, setRefresh] = useState(0);

    useEffect(() => {

        let active = true;

        setLoading(true);
        setError("");

        getJobs(status ? { status } : {})

            .then(response => {
                if (active) setJobs(response.data);
            })

            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to load jobs"
                    );
                }
            })

            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [status, refresh]);

    const handleSave = async (data) => {

        setSaving(true);
        setFormError("");

        try {

            if (editingJob) {
                await updateJob(editingJob._id, data);
            } else {
                await createJob(data);
            }

            setShowModal(false);
            setRefresh(prev => prev + 1);

        } catch (error) {

            setFormError(
                error.response?.data?.message ||
                "Failed to save job"
            );

        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (job) => {

        if (!window.confirm(
            `Delete ${job.title}?`
        )) return;

        setSaving(true);
        setError("");

        try {

            await deleteJob(job._id);
            setRefresh(prev => prev + 1);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete job"
            );

        } finally {
            setSaving(false);
        }
    };

    const openModal = (job = null) => {
        setEditingJob(job);
        setFormError("");
        setShowModal(true);
    };

    return (
        <div>

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>

                    <h1 className="text-3xl font-bold">
                        Jobs
                    </h1>

                    <p className="text-slate-500 mt-1">
                        Manage your job openings.
                    </p>

                </div>

                {canEdit && (

                    <button
                        disabled={saving}
                        onClick={() => openModal()}
                        className="bg-indigo-600 text-white px-4 py-3 rounded-lg flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Create Job
                    </button>

                )}

            </div>

            <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="border rounded-lg bg-white p-3 mb-6"
            >
                <option value="">All Statuses</option>
                <option>Open</option>
                <option>Closed</option>
                <option>On Hold</option>
            </select>

            {error && (

                <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                    {error}
                </div>

            )}

            {loading ? (

                <p>Loading jobs...</p>

            ) : jobs.length === 0 ? (

                <p className="text-slate-500">
                    No jobs found.
                </p>

            ) : (

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                    {jobs.map(job => (

                        <div
                            key={job._id}
                            className="bg-white border border-slate-200 rounded-xl p-6"
                        >

                            <div className="flex justify-between items-start gap-3">

                                <div>

                                    <h2 className="text-xl font-semibold">
                                        {job.title}
                                    </h2>

                                    <p className="text-slate-500 text-sm">
                                        {job.department}
                                    </p>

                                </div>

                                <span className={
                                    `px-3 py-1 rounded-full text-xs ${job.status === "Open"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-slate-100 text-slate-700"
                                    }`
                                }>
                                    {job.status}
                                </span>

                            </div>

                            <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600">

                                <span className="flex gap-2 items-center">
                                    <MapPin size={16} />
                                    {job.location}
                                </span>

                                <span className="flex gap-2 items-center">
                                    <Briefcase size={16} />
                                    {job.experienceRequired} years
                                </span>

                            </div>

                            <p className="mt-4 text-slate-600 whitespace-pre-wrap">
                                {job.description}
                            </p>

                            <div className="flex flex-wrap gap-2 mt-4">

                                {job.requiredSkills?.map(skill => (

                                    <span
                                        key={skill}
                                        className="bg-indigo-50 text-indigo-700 px-3 py-1 text-xs rounded"
                                    >
                                        {skill}
                                    </span>

                                ))}

                            </div>

                            <div className="flex justify-end gap-4 mt-5 border-t pt-4">

                                {canEdit && (

                                    <button
                                        disabled={saving}
                                        onClick={() => openModal(job)}
                                        className="flex items-center gap-2 text-indigo-600"
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>

                                )}

                                {canDelete && (

                                    <button
                                        disabled={saving}
                                        onClick={() => handleDelete(job)}
                                        className="flex items-center gap-2 text-red-600"
                                    >
                                        <Trash2 size={16} />
                                        Delete
                                    </button>

                                )}

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {showModal && (

                <Modal
                    title={editingJob ? "Edit Job" : "Create Job"}
                    busy={saving}
                    onClose={() => setShowModal(false)}
                >

                    {formError && (
                        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                            {formError}
                        </div>
                    )}

                    <JobForm
                        job={editingJob}
                        onSubmit={handleSave}
                        loading={saving}
                        onCancel={() => setShowModal(false)}
                    />

                </Modal>

            )}

        </div>
    );
}

export default Jobs;