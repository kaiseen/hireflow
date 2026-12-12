
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export const extractText = async (
    buffer,
    fileType
) => {

    if (fileType === "pdf") {

        const parser = new PDFParse({
            data: buffer
        });

        try {

            const result = await parser.getText();

            return result.pages.map(page => ({
                page: page.num,
                text: page.text
            }));

        } finally {
            await parser.destroy();
        }
    }

    if (fileType === "docx") {

        const result = await mammoth.extractRawText({
            buffer
        });

        return [
            {
                page: null,
                text: result.value
            }
        ];
    }

    if (fileType === "txt") {

        return [
            {
                page: null,
                text: new TextDecoder(
                    "utf-8",
                    { fatal: true }
                ).decode(buffer)
            }
        ];
    }

    throw new Error("Unsupported document type");
};
