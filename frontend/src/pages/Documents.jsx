
import {
    useState,
    useEffect,
    useRef
} from "react";

import {
    FileText,
    UploadCloud,
    Trash2,
    Loader2
} from "lucide-react";

import api from "../services/api";

import {
    useAuth
} from "../context/AuthContext";

function Documents() {

    const { user } = useAuth();

    const inputRef = useRef(null);

    const [documents, setDocuments] = useState([]);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const canUpload = [
        "admin",
        "recruiter"
    ].includes(user?.role);

    const canDelete = user?.role === "admin";

    const fetchDocuments = async () => {

        try {

            const response = await api.get("/documents");

            setDocuments(response.data.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to load documents"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const selectFile = (selectedFile) => {

        setError("");
        setSuccess("");
        setFile(null);

        if (!selectedFile) return;

        const extension = selectedFile.name
            .split(".")
            .pop()
            .toLowerCase();

        if (
            !["pdf", "docx", "txt"].includes(extension)
        ) {
            setError("Only PDF, DOCX and TXT are allowed");
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("File must not exceed 5 MB");
            return;
        }

        setFile(selectedFile);

        setTitle(
            selectedFile.name.replace(/\.[^.]+$/, "")
                .slice(0, 200)
        );
    };

    const handleUpload = async (e) => {

        e.preventDefault();

        if (!file || !canUpload || uploading) return;

        setUploading(true);
        setError("");
        setSuccess("");

        try {

            const formData = new FormData();

            formData.append("file", file);
            formData.append("title", title);

            await api.post("/documents", formData);

            setSuccess(
                "Document uploaded and indexed successfully"
            );

            setFile(null);
            setTitle("");

            if (inputRef.current) {
                inputRef.current.value = "";
            }

            await fetchDocuments();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Document upload failed"
            );

        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {

        if (!canDelete || deleting) return;

        const confirmed = window.confirm(
            "Delete this document from the AI knowledge base?"
        );

        if (!confirmed) return;

        setDeleting(id);
        setError("");
        setSuccess("");

        try {

            await api.delete(`/documents/${id}`);

            setSuccess("Document deleted successfully");

            await fetchDocuments();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete document"
            );

        } finally {
            setDeleting(null);
        }
    };

    return (
        <div>

            <h1 className="text-3xl font-bold">
                Documents
            </h1>

            <p className="text-slate-500 mt-2 mb-6">
                Manage the AI assistant's knowledge base.
            </p>

            {error && (
                <div
                    role="alert"
                    className="bg-red-100 text-red-700 p-4 rounded-lg mb-5"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    role="status"
                    className="bg-green-100 text-green-700 p-4 rounded-lg mb-5"
                >
                    {success}
                </div>
            )}

            {canUpload && (

                <form
                    onSubmit={handleUpload}
                    className="bg-white border rounded-xl p-6 mb-8"
                >

                    <div className="border-2 border-dashed rounded-xl p-8 text-center bg-slate-50">

                        <UploadCloud
                            size={42}
                            className="mx-auto text-indigo-600"
                        />

                        <h2 className="font-semibold text-xl mt-3">
                            Upload Knowledge Document
                        </h2>

                        <p className="text-sm text-slate-500 mt-2">
                            PDF, DOCX or TXT · Maximum 5 MB
                        </p>

                        <input
                            ref={inputRef}
                            type="file"
                            accept=".pdf,.docx,.txt"
                            disabled={uploading}
                            className="hidden"
                            onChange={e =>
                                selectFile(e.target.files[0])
                            }
                        />

                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => inputRef.current.click()}
                            className="bg-indigo-600 text-white px-5 py-3 rounded-lg mt-4"
                        >
                            Choose Document
                        </button>

                    </div>

                    {file && (

                        <div className="mt-5">

                            <p className="text-sm mb-3">
                                Selected: {file.name}
                            </p>

                            <label className="block text-sm font-medium mb-2">
                                Document title
                            </label>

                            <input
                                value={title}
                                maxLength={200}
                                disabled={uploading}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full border rounded-lg p-3"
                                placeholder="Document title"
                            />

                            <button
                                type="submit"
                                disabled={uploading}
                                className="w-full bg-indigo-600 text-white p-3 rounded-lg mt-4 disabled:opacity-50"
                            >
                                {uploading
                                    ? "Extracting and indexing..."
                                    : "Upload Document"}
                            </button>

                        </div>

                    )}

                </form>

            )}

            <h2 className="text-xl font-semibold mb-4">
                Knowledge Base ({documents.length})
            </h2>

            {loading ? (

                <Loader2 className="animate-spin text-indigo-600" />

            ) : documents.length === 0 ? (

                <div className="bg-white border rounded-xl p-10 text-center text-slate-500">
                    No documents uploaded yet.
                </div>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

                    {documents.map(document => (

                        <div
                            key={document._id}
                            className="bg-white border rounded-xl p-5"
                        >

                            <div className="flex justify-between items-start">

                                <FileText
                                    size={36}
                                    className="text-indigo-600"
                                />

                                {canDelete && (

                                    <button
                                        disabled={Boolean(deleting)}
                                        onClick={() =>
                                            handleDelete(document._id)
                                        }
                                        className="text-red-500 hover:text-red-700 disabled:opacity-50"
                                        aria-label="Delete document"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                )}

                            </div>

                            <h3 className="font-semibold text-lg mt-4 break-words">
                                {document.title}
                            </h3>

                            <p className="text-sm text-slate-500 break-all">
                                {document.originalName}
                            </p>

                            <div className="flex gap-3 mt-4 text-xs text-slate-600">

                                <span className="bg-slate-100 rounded px-2 py-1">
                                    {document.fileType.toUpperCase()}
                                </span>

                                <span className="bg-slate-100 rounded px-2 py-1">
                                    {document.chunkCount} chunks
                                </span>

                            </div>

                            <p className="text-xs text-slate-400 mt-4">
                                Uploaded: {
                                    new Date(
                                        document.createdAt
                                    ).toLocaleDateString()
                                }
                            </p>

                            <p className="text-sm text-green-600 mt-3">
                                Text extracted
                            </p>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default Documents;
