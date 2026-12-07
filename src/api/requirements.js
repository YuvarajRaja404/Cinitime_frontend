import api, { clean } from "./client.js";

// Public, OPEN only. params: { projectType, city, page, size }
export const listRequirements = (params) => api.get("/requirements", { params: clean(params) }).then((r) => r.data);

// Actor
export const applyToRequirement = (id) => api.post(`/requirements/${id}/apply`).then((r) => r.data);
export const listMyApplications = () => api.get("/applications/me").then((r) => r.data);

// Recruiter. body: { title, projectType, city, ageRange, description? }
export const createRequirement = (body) => api.post("/requirements", body).then((r) => r.data);
export const listMyRequirements = () => api.get("/requirements/mine").then((r) => r.data);
export const listRequirementApplications = (id) => api.get(`/requirements/${id}/applications`).then((r) => r.data);
