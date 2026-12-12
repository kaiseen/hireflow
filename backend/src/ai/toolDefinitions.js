
export const tools = [
    {
        type: "function",

        function: {
            name: "search_candidates",

            description:
                "Search live candidate records using name, skills, experience, notice period, or hiring stage.",

            parameters: {
                type: "object",

                properties: {
                    name: {
                        type: "string",
                        description: "Candidate name or partial name"
                    },

                    skills: {
                        type: "array",
                        items: {
                            type: "string"
                        },
                        description:
                            "Required skills. All listed skills must match."
                    },

                    minExperience: {
                        type: "number",
                        description: "Minimum experience in years"
                    },

                    maxNoticePeriod: {
                        type: "integer",
                        description: "Maximum notice period in days"
                    },

                    stage: {
                        type: "string",
                        enum: [
                            "Applied",
                            "Screening",
                            "Interview",
                            "Offer",
                            "Hired",
                            "Rejected"
                        ]
                    },

                    limit: {
                        type: "integer",
                        description:
                            "Maximum number of results, between 1 and 20"
                    }
                },

                additionalProperties: false
            }
        }
    },

    {
        type: "function",

        function: {
            name: "search_jobs",

            description:
                "Search recruitment job openings using title, department, skills, or status.",

            parameters: {
                type: "object",

                properties: {
                    title: {
                        type: "string"
                    },

                    department: {
                        type: "string"
                    },

                    skill: {
                        type: "string"
                    },

                    status: {
                        type: "string",
                        enum: ["Open", "Closed", "On Hold"]
                    },

                    limit: {
                        type: "integer"
                    }
                },

                additionalProperties: false
            }
        }
    },

    {
        type: "function",

        function: {
            name: "get_recruitment_stats",

            description:
                "Get total candidates, open jobs, and candidate counts for each hiring stage.",

            parameters: {
                type: "object",
                properties: {},
                additionalProperties: false
            }
        }
    }


    ,{
        type: "function",

        function: {

            name: "search_documents",

            description:
                "Search uploaded HR policies, recruitment guidelines, company rules and other documents. Use concise relevant keywords.",

            parameters: {

                type: "object",

                properties: {

                    query: {
                        type: "string",
                        description:
                            "Relevant document search keywords"
                    },

                    limit: {
                        type: "integer",
                        description:
                            "Maximum chunks to retrieve, from 1 to 10"
                    }
                },

                required: ["query"],

                additionalProperties: false
            }
        }
    },

    {
        type: "function",

        function: {

            name: "propose_candidate_stage_change",

            description:
                "Create a pending stage change proposal only when the user explicitly requests a candidate stage change. Search for the candidate first. This tool does not execute the change.",

            parameters: {

                type: "object",

                properties: {

                    candidateId: {
                        type: "string",
                        description:
                            "Exact candidate recordId returned by search_candidates"
                    },

                    proposedStage: {
                        type: "string",

                        enum: [
                            "Applied",
                            "Screening",
                            "Interview",
                            "Offer",
                            "Hired",
                            "Rejected"
                        ]
                    }
                },

                required: [
                    "candidateId",
                    "proposedStage"
                ],

                additionalProperties: false
            }
        }
    }


];
