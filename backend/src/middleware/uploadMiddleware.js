
import multer from "multer";
import path from "node:path";

export const uploadCSV = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {
        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        if (extension !== ".csv") {
            const error = new Error(
                "Only CSV files are allowed"
            );

            error.statusCode = 400;

            return callback(error);
        }

        callback(null, true);
    }
});
