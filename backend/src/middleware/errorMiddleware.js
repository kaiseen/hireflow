import multer from "multer";
export const errorHandler = (err, req, res, next) => {
    console.error(err.message);

    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof multer.MulterError) {
        return res.status(
            err.code === "LIMIT_FILE_SIZE" ? 413 : 400
        ).json({
            success: false,
            message:
                err.code === "LIMIT_FILE_SIZE"
                    ? "File exceeds the allowed upload size"
                    : "Invalid file upload"
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource ID"
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate record already exists"
        });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    const status = err.statusCode || err.status || 500;

    return res.status(status).json({
        success: false,
        message: status >= 500
            ? "Internal server error"
            : err.message
    });
};
