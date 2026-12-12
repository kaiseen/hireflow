
import api from "./api";

export const getCandidates = async (params = {}) => {
    const response = await api.get("/candidates", {
        params
    });

    return response.data;
};

export const createCandidate = async (data) => {
    const response = await api.post("/candidates", data);

    return response.data;
};

export const updateCandidate = async (id, data) => {
    const response = await api.put(
        `/candidates/${id}`,
        data
    );

    return response.data;
};

export const updateCandidateStage = async (id, stage) => {
    const response = await api.patch(
        `/candidates/${id}/stage`,
        { stage }
    );

    return response.data;
};

export const deleteCandidate = async (id) => {
    const response = await api.delete(
        `/candidates/${id}`
    );

    return response.data;
};