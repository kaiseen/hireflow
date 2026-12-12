
import { useEffect, useState } from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Modal from "../components/Modal";
import CandidateForm from "../components/CandidateForm";

import {
    getCandidates,
    createCandidate,
    updateCandidate,
    updateCandidateStage,
    deleteCandidate
} from "../services/candidateService";

import { getJobs } from "../services/jobService";

const stages = [
    "Applied",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected"
];

function Candidates() {

    const { user } = useAuth();

    const canEdit = ["admin", "recruiter"]
        .includes(user?.role);

    const canDelete = user?.role === "admin";

    const [candidates, setCandidates] = useState([]);
    const [jobs, setJobs] = useState([]);

    const [search, setSearch] = useState("");
    const [stage, setStage] = useState("");
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingCandidate, setEditingCandidate] =
        useState(null);

    const [refresh, setRefresh] = useState(0);

    // Load candidates whenever filters change
    useEffect(() => {

        let active = true;

        setLoading(true);
        setError("");

        const timer = setTimeout(async () => {
            try {

                const response = await getCandidates({
                    search,
                    stage,
                    page,
                    limit: 10
                });

                if (!active) return;

                setCandidates(response.data);
                setPagination(response.pagination);

                if (
                    page > 1 &&
                    page > response.pagination.totalPages
                ) {
                    setPage(
                        Math.max(1, response.pagination.totalPages)
                    );
                }

            } catch (error) {

                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to load candidates"
                    );
                }

            } finally {

                if (active) setLoading(false);

            }
        }, 300);

        return () => {
            active = false;
            clearTimeout(timer);
        };

    }, [search, stage, page, refresh]);

    // Load available jobs
    useEffect(() => {
        getJobs()
            .then(response => setJobs(response.data))
            .catch(() => setError("Failed to load jobs"));
    }, []);

    const openCreateModal = () => {
        setEditingCandidate(null);
        setFormError("");
        setShowModal(true);
    };

    const openEditModal = (candidate) => {
        setEditingCandidate(candidate);
        setFormError("");
        setShowModal(true);
    };

    const handleSave = async (data) => {

        setSaving(true);
        setFormError("");

        try {

            if (editingCandidate) {
                await updateCandidate(
                    editingCandidate._id,
                    data
                );
            } else {
                await createCandidate(data);
                setPage(1);
            }

            setShowModal(false);
            setRefresh(prev => prev + 1);

        } catch (error) {

            setFormError(
                error.response?.data?.message ||
                "Failed to save candidate"
            );

        } finally {
            setSaving(false);
        }
    };

    const handleStageChange = async (id, newStage) => {

        setError("");
        setSaving(true);

        try {

            await updateCandidateStage(id, newStage);

            setRefresh(prev => prev + 1);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to update stage"
            );

        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (candidate) => {

        if (!window.confirm(
            `Delete ${candidate.name}?`
        )) return;

        setError("");
        setSaving(true);

        try {

            await deleteCandidate(candidate._id);
            setRefresh(prev => prev + 1);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete candidate"
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <div>

            {/* Page header */}

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>
                    <h1 className="text-3xl font-bold">
                        Candidates
                    </h1>

                    <p className="text-slate-500 mt-1">
                        Manage your recruitment pipeline.
                    </p>
                </div>

                {canEdit && (
                    <button
                        onClick={openCreateModal}
                        disabled={saving}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-3 rounded-lg"
                    >
                        <Plus size={20} />
                        Add Candidate
                    </button>
                )}

            </div>

            {/* Search and filters */}

            <div className="flex flex-wrap gap-4 mb-6">

                <div className="relative flex-1 min-w-48">

                    <Search
                        size={18}
                        className="absolute left-3 top-3.5 text-slate-400"
                    />

                    <input
                        value={search}
                        onChange={e => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search candidates..."
                        className="w-full border bg-white rounded-lg pl-10 pr-4 py-3"
                    />

                </div>

                <select
                    value={stage}
                    onChange={e => {
                        setStage(e.target.value);
                        setPage(1);
                    }}
                    className="border bg-white rounded-lg px-4 py-3"
                >
                    <option value="">All Stages</option>

                    {stages.map(item => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>

            </div>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            {/* Candidate table */}

            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">

                <table className="w-full text-left text-sm">

                    <thead className="bg-slate-50 text-slate-600">

                        <tr>
                            {[
                                "Candidate",
                                "Skills",
                                "Job",
                                "Experience",
                                "Notice",
                                "Stage",
                                "Actions"
                            ].map(item => (
                                <th key={item} className="p-4">
                                    {item}
                                </th>
                            ))}
                        </tr>

                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan={7} className="p-8 text-center">
                                    Loading candidates...
                                </td>
                            </tr>

                        ) : candidates.length === 0 ? (

                            <tr>
                                <td colSpan={7} className="p-8 text-center text-slate-500">
                                    No candidates found.
                                </td>
                            </tr>

                        ) : candidates.map(candidate => (

                            <tr
                                key={candidate._id}
                                className="border-t border-slate-100 hover:bg-slate-50"
                            >

                                <td className="p-4">

                                    <p className="font-semibold">
                                        {candidate.name}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        {candidate.email}
                                    </p>

                                </td>

                                <td className="p-4">

                                    <div className="flex flex-wrap gap-1">

                                        {candidate.skills?.map(skill => (
                                            <span
                                                key={skill}
                                                className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded"
                                            >
                                                {skill}
                                            </span>
                                        ))}

                                    </div>

                                </td>

                                <td className="p-4">
                                    {candidate.currentJob?.title || "Unassigned"}
                                </td>

                                <td className="p-4">
                                    {candidate.experience == null
                                        ? "Unknown"
                                        : `${candidate.experience} yrs`}
                                </td>

                                <td className="p-4">
                                    {candidate.noticePeriod == null
                                        ? "Unknown"
                                        : candidate.noticePeriod === 0
                                            ? "Immediate"
                                            : `${candidate.noticePeriod} days`}
                                </td>

                                <td className="p-4">

                                    <select
                                        value={candidate.stage}
                                        disabled={!canEdit || saving}
                                        onChange={e =>
                                            handleStageChange(
                                                candidate._id,
                                                e.target.value
                                            )
                                        }
                                        className="bg-slate-100 rounded-lg p-2"
                                    >

                                        {stages.map(item => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}

                                    </select>

                                </td>

                                <td className="p-4">

                                    <div className="flex gap-3">

                                        {canEdit && (
                                            <button
                                                aria-label="Edit candidate"
                                                disabled={saving}
                                                onClick={() => openEditModal(candidate)}
                                                className="text-indigo-600"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                        )}

                                        {canDelete && (
                                            <button
                                                aria-label="Delete candidate"
                                                disabled={saving}
                                                onClick={() => handleDelete(candidate)}
                                                className="text-red-600"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}

            <div className="flex justify-between items-center mt-5">

                <p className="text-sm text-slate-500">
                    Total: {pagination.total} candidates
                </p>

                <div className="flex items-center gap-3">

                    <button
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(prev => prev - 1)}
                        className="border bg-white px-3 py-2 rounded disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <span className="text-sm">
                        Page {page} of {Math.max(1, pagination.totalPages)}
                    </span>

                    <button
                        disabled={
                            page >= pagination.totalPages || loading
                        }
                        onClick={() => setPage(prev => prev + 1)}
                        className="border bg-white px-3 py-2 rounded disabled:opacity-40"
                    >
                        Next
                    </button>

                </div>

            </div>

            {/* Add/Edit modal */}

            {showModal && (

                <Modal
                    title={
                        editingCandidate
                            ? "Edit Candidate"
                            : "Add Candidate"
                    }
                    busy={saving}
                    onClose={() => setShowModal(false)}
                >

                    {formError && (
                        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                            {formError}
                        </div>
                    )}

                    <CandidateForm
                        candidate={editingCandidate}
                        jobs={jobs}
                        loading={saving}
                        onSubmit={handleSave}
                        onCancel={() => setShowModal(false)}
                    />

                </Modal>

            )}

        </div>
    );
}

export default Candidates;