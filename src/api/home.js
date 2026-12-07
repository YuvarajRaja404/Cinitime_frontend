import api from "./client.js";

export const getHome = () => api.get("/home").then((r) => r.data);
