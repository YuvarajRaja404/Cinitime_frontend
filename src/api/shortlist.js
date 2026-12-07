import api from "./client.js";

export const getShortlist = () => api.get("/shortlist").then((r) => r.data);
export const addToShortlist = (actorId) => api.post(`/shortlist/${actorId}`).then(() => undefined);
export const removeFromShortlist = (actorId) => api.delete(`/shortlist/${actorId}`).then(() => undefined);
