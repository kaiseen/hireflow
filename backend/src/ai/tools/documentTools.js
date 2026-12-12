
import Document from "../../models/Document.js";
import { z } from "zod";

const schema = z.object({

    query: z.string()
        .trim()
        .min(2)
        .max(300),

    limit: z.number()
        .int()
        .min(1)
        .max(10)
        .default(5)

}).strict();

const stopWords = new Set([
    "the", "is", "a", "an", "of",
    "for", "to", "in", "and", "what",
    "how", "does", "are", "can",
    "company", "about", "me", "tell"
]);

const tokenize = (text) => {

    return [
        ...new Set(
            text.toLowerCase()
                .match(/[a-z0-9]+/g) || []
        )
    ].filter(word =>
        word.length > 1 &&
        !stopWords.has(word)
    );
};

export const searchDocuments = async (args) => {

    const input = schema.parse(args);

    const keywords = tokenize(input.query);

    if (!keywords.length) {

        return {
            total: 0,
            returned: 0,
            truncated: false,
            records: []
        };
    }

    const documents = await Document.find(
        {
            $text: {
                $search: keywords.join(" ")
            }
        },
        {
            score: {
                $meta: "textScore"
            },

            title: 1,
            originalName: 1,
            chunks: 1
        }
    )
        .sort({
            score: { $meta: "textScore" }
        })
        .limit(20)
        .lean();

    const matches = [];

    for (const document of documents) {

        for (const chunk of document.chunks) {

            const words = new Set(
                chunk.text.toLowerCase()
                    .match(/[a-z0-9]+/g) || []
            );

            const score = keywords.reduce(
                (total, keyword) =>
                    total + Number(words.has(keyword)),
                0
            );

            if (score > 0) {

                matches.push({
                    score,

                    type: "document",

                    recordId: String(document._id),

                    title: document.title,

                    data: {
                        fileName: document.originalName,
                        page: chunk.page,
                        chunkIndex: chunk.chunkIndex,
                        excerpt: chunk.text
                    }
                });
            }
        }
    }

    matches.sort(
        (a, b) => b.score - a.score
    );

    const records = matches
        .slice(0, input.limit)
        .map(({ score, ...record }) => record);

    return {
        total: matches.length,
        returned: records.length,

        truncated:
            matches.length > records.length ||
            documents.length === 20,

        records
    };
};
