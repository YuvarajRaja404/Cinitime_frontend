import api, { clean } from "./client.js";

export const listNews = (params) => api.get("/news", { params: clean(params) }).then((r) => r.data);
