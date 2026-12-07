import { AxiosError } from "axios";
import { findUser, save } from "./db.js";
import { routes } from "./handlers.js";
import { MockError, forbidden, notFound, unauthorized } from "./helpers.js";

const LATENCY_MS = 200;
const clone = (v) => (v === "" || v === undefined ? v : JSON.parse(JSON.stringify(v)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function readHeader(headers, name) {
  if (!headers) return undefined;
  return typeof headers.get === "function" ? headers.get(name) : headers[name];
}

function userFromToken(headers) {
  const m = /^Bearer mock-jwt\.(\d+)$/.exec(readHeader(headers, "Authorization") || "");
  return m ? findUser(Number(m[1])) : undefined;
}

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

// A multipart upload becomes { file: { name, type, size, dataUrl } } so the handler can store it.
async function parseBody(data) {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    const file = data.get("file");
    if (!(file instanceof Blob)) return {};
    return { file: { name: file.name || "image", type: file.type, size: file.size, dataUrl: await readAsDataUrl(file) } };
  }
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function respond(config, status, data) {
  const response = { data: clone(data), status, statusText: String(status), headers: {}, config, request: {} };
  if (status < 400) return Promise.resolve(response);
  const code = status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST;
  return Promise.reject(new AxiosError(data.message, code, config, {}, response));
}

const errorBody = (e) => {
  const body = { status: e.status, code: e.code, message: e.message };
  if (e.fields) body.fields = e.fields;
  return body;
};

// Axios adapter: answers a request from the in-memory database, using the contract's shapes.
export async function mockAdapter(config) {
  await wait(LATENCY_MS);
  const method = (config.method || "get").toLowerCase();
  const path = (config.url || "").split("?")[0].replace(/^https?:\/\/[^/]+/, "").replace(/^\/api\/v1/, "");

  try {
    const match = routes.find((r) => r.method === method && r.re.test(path));
    if (!match) throw notFound("Route not found.");

    let user;
    if (match.auth) {
      user = userFromToken(config.headers);
      if (!user) throw unauthorized();
      if (Array.isArray(match.auth) && !match.auth.includes(user.role)) throw forbidden();
    }

    const result = match.handler({
      params: match.re.exec(path).slice(1),
      query: config.params || {},
      body: await parseBody(config.data),
      user,
    });
    if (method !== "get") save();
    return respond(config, result.status, result.data);
  } catch (e) {
    if (e instanceof MockError || (e && e.status && e.code)) return respond(config, e.status, errorBody(e));
    console.error("Mock API error", e);
    return respond(config, 500, { status: 500, code: "SERVER_ERROR", message: "Something went wrong." });
  }
}
