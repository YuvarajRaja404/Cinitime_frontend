import { Link } from "react-router-dom";

export function LogoMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#E50914" />
      <path d="M12 9.5v13l11-6.5z" fill="#fff" />
    </svg>
  );
}

export default function Logo({ onClick }) {
  return (
    <Link to="/" className="brand" onClick={onClick} aria-label="Cinitimes home">
      <LogoMark />
      <span>
        Cini<span className="brand-accent">times</span>
      </span>
    </Link>
  );
}
