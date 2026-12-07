import api from "./client.js";

export const listPlans = () => api.get("/plans").then((r) => r.data);
