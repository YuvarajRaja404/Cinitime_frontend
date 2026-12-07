import api from "./client.js";

export const listMovies = () => api.get("/movies").then((r) => r.data);
