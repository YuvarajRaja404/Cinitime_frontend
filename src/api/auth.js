import api from "./client.js";

// The client never sends a role at login. Register sends the chosen role (ACTOR or RECRUITER only).
export const register = (payload) => api.post("/auth/register", payload).then((r) => r.data);
export const login = (email, password) => api.post("/auth/login", { email, password }).then((r) => r.data);
export const getMe = () => api.get("/auth/me").then((r) => r.data);
