
import {
    getGroqClient,
    getGroqModel
} from "../config/groq.js";

import {
    SYSTEM_PROMPT
} from "../ai/systemPrompt.js";

import {
    tools
} from "../ai/toolDefinitions.js";

import {
    executeTool
} from "../ai/toolExecutor.js";

const MAX_ITERATIONS = 5;
const MAX_TOOL_CALLS = 8;

export const runAgent = async (
    question,
    user,
    history = []
) => {

    const groq = getGroqClient();

    const messages = [
        {
            role: "system",
            content: SYSTEM_PROMPT
        },

        ...history,

        {
            role: "user",
            content: question
        }
    ];

    const sources = [];
    const toolTrace = [];

    let toolCallCount = 0;
    let successfulToolCalls = 0;

    for (
        let iteration = 0;
        iteration < MAX_ITERATIONS;
        iteration++
    ) {

        const completion =
            await groq.chat.completions.create({

                model: getGroqModel(),

                messages,

                tools,

                tool_choice:
                    iteration === 0 ? "required" : "auto",

                temperature: 0.1,

                max_completion_tokens: 1500
            });

        const response = completion.choices[0]?.message;

        if (!response) {
            throw new Error("Empty AI response");
        }

        // If the model has finished using tools
        if (!response.tool_calls?.length) {

            if (!successfulToolCalls) {
                return {
                    answer:
                        "I don't know based on the available data. I could not retrieve the required information.",
                    sources: [],
                    toolTrace
                };
            }

            let answer = response.content?.trim() ||
                "I don't know based on the available data.";

            // Reject references to nonexistent sources
            const validIds = new Set(
                sources.map(source => source.id)
            );

            const citedIds = [
                ...answer.matchAll(/\[(S\d+)\]/g)
            ].map(match => match[1]);

            const invalidCitation = citedIds.some(
                id => !validIds.has(id)
            );

            if (
                invalidCitation ||
                (sources.length > 0 && citedIds.length === 0)
            ) {
                answer =
                    "I retrieved recruitment records, but could not generate a reliably cited answer. Please review the sources below or rephrase your question.";
            }

            return {
                answer,
                sources,
                toolTrace
            };
        }

        // Preserve assistant tool-call message
        messages.push({
            role: "assistant",
            content: response.content || null,
            tool_calls: response.tool_calls
        });

        // Execute requested tools
        for (const call of response.tool_calls) {

            toolCallCount++;

            const toolName = call.function.name;

            const result =
                toolCallCount <= MAX_TOOL_CALLS
                    ? await executeTool(
                        toolName,
                        call.function.arguments,
                        user
                    )
                    : {
                        error: "Tool execution limit reached"
                    };

            let toolResult = result;

            if (!result.error) {

                successfulToolCalls++;

                const records = result.records.map(record => {

                    const source = {
                        id: `S${sources.length + 1}`,
                        ...record
                    };

                    sources.push(source);

                    return source;
                });

                // Include evidence even for zero-result searches
                const searchSource = {
                    id: `S${sources.length + 1}`,
                    type: "query",
                    recordId: null,
                    title: `Database query: ${toolName}`,
                    data: {
                        total: result.total,
                        returned: result.returned,
                        truncated: result.truncated
                    }
                };

                sources.push(searchSource);

                toolResult = {
                    ...result,
                    records,
                    querySource: searchSource
                };
            }

            toolTrace.push({
                tool: toolName,
                success: !result.error,
                returned: result.returned ?? 0
            });

            messages.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify(toolResult)
            });
        }
    }

    return {
        answer:
            "I could not complete the request within the tool execution limit. Please ask a more specific question.",
        sources,
        toolTrace
    };
};
