import { APPLICATION_STATUS_LABELS, REQUIREMENT_STATUS_LABELS } from "../api/enums.js";

const APPLICATION_STYLE = {
  APPLIED: "text-bg-secondary",
  SHORTLISTED: "text-bg-info",
  REJECTED: "text-bg-danger",
  HIRED: "text-bg-success",
};

const REQUIREMENT_STYLE = {
  PENDING: "text-bg-warning",
  OPEN: "text-bg-success",
  CLOSED: "text-bg-secondary",
  REJECTED: "text-bg-danger",
};

export function ApplicationStatusBadge({ status }) {
  return <span className={`badge ${APPLICATION_STYLE[status] || "text-bg-secondary"}`}>{APPLICATION_STATUS_LABELS[status] || status}</span>;
}

export function RequirementStatusBadge({ status }) {
  return <span className={`badge ${REQUIREMENT_STYLE[status] || "text-bg-secondary"}`}>{REQUIREMENT_STATUS_LABELS[status] || status}</span>;
}

export function VerifiedPill({ verified }) {
  return verified ? <span className="badge text-bg-success">Verified</span> : <span className="badge text-bg-secondary">Not verified</span>;
}
