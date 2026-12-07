import api, { clean } from "./client.js";

export const getStats = () => api.get("/admin/stats").then((r) => r.data);

export const listUsers = (params) => api.get("/admin/users", { params: clean(params) }).then((r) => r.data);
export const setVerification = (id, verified) =>
  api.patch(`/admin/users/${id}/verification`, { verified }).then(() => undefined);

export const listAllRequirements = (params) => api.get("/admin/requirements", { params: clean(params) }).then((r) => r.data);
// status: "OPEN" | "REJECTED" | "CLOSED"
export const setRequirementStatus = (id, status) =>
  api.patch(`/admin/requirements/${id}/status`, { status }).then(() => undefined);

// body: { headline, category, body?, imageUrl?, videoUrl? }
export const publishNews = (body) => api.post("/admin/news", body).then((r) => r.data);
// body: { name, pricePerMonth, features }
export const updatePlan = (code, body) => api.put(`/admin/plans/${code}`, body).then((r) => r.data);

// Movies. body: { title, genre, language, posterUrl, trailerUrl? }
export const createMovie = (body) => api.post("/admin/movies", body).then((r) => r.data);
export const updateMovie = (id, body) => api.put(`/admin/movies/${id}`, body).then((r) => r.data);
export const deleteMovie = (id) => api.delete(`/admin/movies/${id}`).then(() => undefined);
