
export const chunkText = (
    pages,
    chunkSize = 1000,
    overlap = 150
) => {

    if (
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error("Invalid chunk configuration");
    }

    const chunks = [];

    for (const page of pages) {

        const text = page.text
            .replace(/\s+/g, " ")
            .trim();

        if (!text) continue;

        let start = 0;

        while (start < text.length) {

            const end = Math.min(
                start + chunkSize,
                text.length
            );

            const content = text
                .slice(start, end)
                .trim();

            if (content) {

                chunks.push({
                    chunkIndex: chunks.length,
                    text: content,
                    page: page.page ?? null
                });
            }

            if (end === text.length) break;

            start = end - overlap;
        }
    }

    return chunks;
};
