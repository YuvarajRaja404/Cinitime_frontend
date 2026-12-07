// Errors use the contract shape: { status, code, message, fields? }.
export class MockError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (fields, message = "Please check the highlighted fields.") =>
  new MockError(400, "VALIDATION_ERROR", message, fields);
export const unauthorized = (message = "Please log in to continue.") => new MockError(401, "UNAUTHORIZED", message);
export const forbidden = (message = "You do not have access to this.") => new MockError(403, "FORBIDDEN", message);
export const notFound = (message = "Not found.") => new MockError(404, "NOT_FOUND", message);
export const conflict = (message, fields) => new MockError(409, "CONFLICT", message, fields);

export const ok = (data) => ({ status: 200, data });
export const created = (data) => ({ status: 201, data });
export const noContent = () => ({ status: 204, data: "" });

// Paged list in the contract shape. Defaults: page 0, size 12.
export function paginate(list, query = {}) {
  const page = Math.max(0, parseInt(query.page, 10) || 0);
  const size = Math.min(100, Math.max(1, parseInt(query.size, 10) || 12));
  const totalElements = list.length;
  return {
    content: list.slice(page * size, page * size + size),
    page,
    size,
    totalElements,
    totalPages: Math.ceil(totalElements / size),
  };
}

export const text = (v) => (typeof v === "string" ? v.trim() : "");
export const has = (haystack, needle) => String(haystack ?? "").toLowerCase().includes(String(needle).toLowerCase());
export const newestFirst = (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id - a.id);
