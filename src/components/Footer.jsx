import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import { SITE } from "../config/site.js";

const COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Explore Actors", to: "/explore" },
      { label: "For Actors", to: "/register" },
      { label: "Plans", to: "/plans" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", to: "/policies#privacy" },
      { label: "Terms & Conditions", to: "/policies#terms" },
      { label: "Refund Policy", to: "/policies#refund" },
      { label: "Cookie Policy", to: "/policies#cookies" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Contact Us", to: "/policies#contact" },
      { label: "Report a Profile", to: "/policies#contact" },
    ],
  },
];

// Brand and tagline on the left, three link columns on the right. All legal links open the one
// Policies page in the same tab, on the right tab.
export default function Footer() {
  return (
    <footer className="app-footer mt-5 pt-4">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-lg-3">
            <Logo />
            <p className="text-secondary mt-2 mb-0">{SITE.tagline}</p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.heading} className="col-6 col-sm-4 col-lg-3 footer-col" aria-label={col.heading}>
              <h2 className="footer-heading">{col.heading}</h2>
              <ul className="list-unstyled mb-0">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link className="footer-link" to={l.to}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <hr className="mt-4 mb-3" />
        <p className="text-secondary small text-center mb-0 pb-2">
          &copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
