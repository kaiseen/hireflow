
import { useRef, useState } from "react";

import {
    UploadCloud,
    FileSpreadsheet,
    X,
    Download
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ImportCSV() {

    const { user } = useAuth();

    const inputRef = useRef(null);

    const canImport = ["admin", "recruiter"]
        .includes(user?.role);

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [report, setReport] = useState(null);

    const selectFile = (selectedFile) => {

        setError("");
        setReport(null);
        setFile(null);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
            setError("Please select a CSV file");
            return;
        }

        if (selectedFile.size > 2 * 1024 * 1024) {
            setError("File must not exceed 2 MB");
            return;
        }

        setFile(selectedFile);
    };

    const handleImport = async () => {

        if (!file || !canImport || loading) return;

        setLoading(true);
        setError("");
        setReport(null);

        try {

            const formData = new FormData();

            formData.append("file", file);

            const response = await api.post(
                "/import/candidates",
                formData,
                {
                    headers: {
                        "Content-Type": undefined
                    }
                }
            );

            setReport(response.data.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "CSV import failed. Check candidates before retrying."
            );

        } finally {
            setLoading(false);
        }
    };

    const downloadSample = () => {

        const content = [
            "Name,Email,Skills,Experience,Notice Period,Stage",
            "Rahul Sharma,rahul.sample@example.com,React;Node.js,2 years,15 days,Applied",
            "Priya Singh,priya.sample@example.com,Python;SQL,N/A,Immediate,Screening",
            "Amit Verma,amit.sample@example.com,Java;AWS,3 years,2 weeks,Interview",
            "Duplicate,RAHUL.SAMPLE@EXAMPLE.COM,React,2,15,Applied",
            "Invalid Candidate,invalid-email,Java,2,N/A,Applied"
        ].join("\n");

        const blob = new Blob(
            [content],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "sample_candidates.csv";
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (!canImport) {
        return (
            <div className="bg-white rounded-xl p-8">
                <h1 className="text-2xl font-bold">
                    Access Denied
                </h1>

                <p className="text-slate-500 mt-2">
                    Only administrators and recruiters can import candidates.
                </p>
            </div>
        );
    }

    return (
        <div>

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>
                    <h1 className="text-3xl font-bold">
                        Import Candidates
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Upload and automatically clean candidate records.
                    </p>
                </div>

                <button
                    onClick={downloadSample}
                    className="flex items-center gap-2 border bg-white px-4 py-3 rounded-lg"
                >
                    <Download size={18} />
                    Download Sample
                </button>

            </div>

            {error && (
                <div
                    role="alert"
                    className="bg-red-100 text-red-700 p-4 rounded-lg mb-5"
                >
                    {error}
                </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-6">

                <div
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                        e.preventDefault();

                        if (!loading) {
                            selectFile(e.dataTransfer.files[0]);
                        }
                    }}
                    className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center bg-slate-50"
                >

                    <UploadCloud
                        size={48}
                        className="mx-auto text-indigo-600 mb-4"
                    />

                    <h2 className="text-xl font-semibold">
                        Drag and drop your CSV file
                    </h2>

                    <p className="text-slate-500 mt-2">
                        CSV only · Maximum 2 MB · Up to 1000 rows
                    </p>

                    <input
                        ref={inputRef}
                        type="file"
                        accept=".csv"
                        className="hidden"
                        disabled={loading}
                        onChange={e => {
                            selectFile(e.target.files[0]);
                            e.target.value = "";
                        }}
                    />

                    <button
                        disabled={loading}
                        onClick={() => inputRef.current.click()}
                        className="bg-indigo-600 text-white px-5 py-3 rounded-lg mt-5 disabled:opacity-50"
                    >
                        Choose CSV File
                    </button>

                </div>

                {file && (

                    <div className="flex justify-between items-center border rounded-lg p-4 mt-5">

                        <div className="flex items-center gap-3">

                            <FileSpreadsheet
                                size={30}
                                className="text-green-600"
                            />

                            <div>
                                <p className="font-medium">
                                    {file.name}
                                </p>

                                <p className="text-sm text-slate-500">
                                    {(file.size / 1024).toFixed(2)} KB
                                </p>
                            </div>

                        </div>

                        <button
                            aria-label="Remove file"
                            disabled={loading}
                            onClick={() => {
                                setFile(null);
                                setReport(null);
                            }}
                        >
                            <X size={20} />
                        </button>

                    </div>

                )}

                <button
                    disabled={!file || loading}
                    onClick={handleImport}
                    className="w-full bg-indigo-600 text-white p-3 rounded-lg mt-5 disabled:opacity-40"
                >
                    {loading
                        ? "Cleaning and importing..."
                        : "Import Candidates"}
                </button>

            </div>

            {report && (

                <div className="mt-8">

                    <h2 className="text-2xl font-semibold mb-5">
                        Import Results
                    </h2>

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

                        {[
                            ["Total Rows", report.totalRows, "text-slate-900"],
                            ["Imported", report.imported, "text-green-600"],
                            ["Duplicates", report.duplicates, "text-amber-600"],
                            ["Rejected", report.rejected, "text-red-600"]
                        ].map(([label, value, color]) => (

                            <div
                                key={label}
                                className="bg-white border rounded-xl p-5"
                            >

                                <p className="text-sm text-slate-500">
                                    {label}
                                </p>

                                <h3 className={`text-3xl font-bold mt-2 ${color}`}>
                                    {value}
                                </h3>

                            </div>

                        ))}

                    </div>

                    {report.errors.length > 0 && (

                        <div className="bg-white border rounded-xl mt-6 overflow-x-auto">

                            <h3 className="font-semibold p-5">
                                Skipped Records
                            </h3>

                            <table className="w-full text-sm text-left">

                                <thead className="bg-slate-50">

                                    <tr>
                                        <th className="p-4">Record</th>
                                        <th className="p-4">Type</th>
                                        <th className="p-4">Reason</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {report.errors.map((item, index) => (

                                        <tr
                                            key={index}
                                            className="border-t"
                                        >

                                            <td className="p-4">
                                                {item.row}
                                            </td>

                                            <td className="p-4 capitalize">
                                                {item.type}
                                            </td>

                                            <td className="p-4 text-slate-600">
                                                {item.message}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}

        </div>
    );
}

export default ImportCSV;
