
import Groq from "groq-sdk";

let client;

export const getGroqClient = () => {
    if (!process.env.GROQ_API_KEY) {
        const error = new Error("Groq API key is not configured");
        error.statusCode = 503;
        throw error;
    }

    if (!client) {
        client = new Groq({
            apiKey: process.env.GROQ_API_KEY,
            timeout: 30000,
            maxRetries: 1
        });
    }

    return client;
};

export const getGroqModel = () =>
    process.env.GROQ_MODEL ||
    "openai/gpt-oss-120b";
