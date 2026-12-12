
import { X } from "lucide-react";
import { useEffect } from "react";

function Modal({ title, children, onClose, busy }) {

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape" && !busy) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKey);

        return () => {
            window.removeEventListener("keydown", handleKey);
        };
    }, [onClose, busy]);

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl shadow-xl"
            >

                <div className="flex justify-between items-center p-5 border-b">

                    <h2 className="text-xl font-semibold">
                        {title}
                    </h2>

                    <button
                        type="button"
                        aria-label="Close dialog"
                        disabled={busy}
                        onClick={onClose}
                        className="text-slate-500 hover:text-red-500"
                    >
                        <X size={24} />
                    </button>

                </div>

                <div className="p-6">
                    {children}
                </div>

            </div>

        </div>
    );
}

export default Modal;