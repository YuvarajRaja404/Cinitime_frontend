const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFmt.format(d);
}

// "PREMIUM" -> "Premium"
export function titleCase(code) {
  return code ? code.charAt(0) + code.slice(1).toLowerCase() : "";
}

export const joinList = (list) => (Array.isArray(list) ? list.join(", ") : "");
