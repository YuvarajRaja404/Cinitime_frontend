import api, { clean } from "./client.js";

// params: { q, category, city, page, size }
export const listActors = (params) => api.get("/actors", { params: clean(params) }).then((r) => r.data);
export const getActor = (id) => api.get(`/actors/${id}`).then((r) => r.data);
export const getMyActor = () => api.get("/actors/me").then((r) => r.data);
// body: { name, city, category, languages, age, bio }
export const updateMyActor = (body) => api.put("/actors/me", body).then((r) => r.data);
