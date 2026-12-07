import api from "./client.js";

export const listProjects = () => api.get("/projects").then((r) => r.data);
