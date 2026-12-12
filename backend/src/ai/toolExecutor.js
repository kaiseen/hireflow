
import {
    searchCandidates
} from "./tools/candidateTools.js";

import {
    searchJobs
} from "./tools/jobTools.js";

import {
    getRecruitmentStats
} from "./tools/statsTools.js";

import {
    searchDocuments
} from "./tools/documentTools.js";

const toolRegistry = new Map([
    ["search_candidates", searchCandidates],
    ["search_jobs", searchJobs],
    ["get_recruitment_stats", getRecruitmentStats],
    ["search_documents", searchDocuments]
]);

export const executeTool = async (
    toolName,
    rawArguments,
    user
) => {

    if (
        !user ||
        !["admin", "recruiter", "viewer"].includes(user.role)
    ) {
        return {
            error: "Unauthorized tool execution"
        };
    }

    const handler = toolRegistry.get(toolName);

    if (!handler) {
        return {
            error: "Requested tool is not available"
        };
    }

    try {

        const args = JSON.parse(rawArguments || "{}");

        return await handler(args);

    } catch (error) {

        if (
            error.name === "ZodError" ||
            error instanceof SyntaxError
        ) {
            return {
                error: "Invalid tool arguments"
            };
        }

        console.error(
            "Tool execution failed:",
            toolName,
            error.name
        );

        return {
            error: "Unable to retrieve requested data"
        };
    }
};
