import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { SITE } from "../config/site.js";
import { POLICY_TABS, UPDATED } from "./policyContent.js";

// One page with tabs. The tab comes from the link: /policies#privacy, #terms, #refund, #cookies, #contact.
export default function Policies() {
  const { hash } = useLocation();
  const id = hash.slice(1);
  const tab = POLICY_TABS.find((t) => t.id === id) || POLICY_TABS[0];

  // Bring the tabs into view when a footer link points here.
  useEffect(() => {
    if (hash) document.getElementById("policy-top")?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [hash]);

  const contact = [
    SITE.supportEmail && { label: "Email", value: SITE.supportEmail, href: `mailto:${SITE.supportEmail}` },
    SITE.phone && { label: "Phone", value: SITE.phone, href: `tel:${SITE.phone.replace(/\s+/g, "")}` },
    SITE.address && { label: "Address", value: SITE.address },
    SITE.hours && { label: "Support hours", value: SITE.hours },
  ].filter(Boolean);

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <div id="policy-top" className="policy-anchor" />
      <nav className="policy-tabs mb-4" aria-label="Policies">
        {POLICY_TABS.map((t) => (
          <Link
            key={t.id}
            to={`/policies#${t.id}`}
            className={`policy-tab ${t.id === tab.id ? "active" : ""}`}
            aria-current={t.id === tab.id ? "page" : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <section aria-labelledby="policy-title">
        <h1 id="policy-title" className="policy-title h2 mb-1">
          {tab.title}
        </h1>
        {tab.id !== "contact" && <p className="text-secondary small mb-3">Last updated: {UPDATED}</p>}

        {tab.blocks.map((b, i) =>
          b.type === "ul" ? (
            <ul key={i} className="mb-3">
              {b.items.map((item) => (
                <li key={item} className="mb-1">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p key={i} className="mb-3">
              {b.text}
            </p>
          )
        )}

        {tab.id === "contact" &&
          (contact.length ? (
            <dl className="ct-card p-3 p-md-4 mb-0 row g-2">
              {contact.map((c) => (
                <div className="col-12 col-sm-6" key={c.label}>
                  <dt className="small text-secondary fw-semibold">{c.label}</dt>
                  <dd className="mb-0">{c.href ? <a href={c.href}>{c.value}</a> : c.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="ct-card p-3 text-secondary">Contact details are coming soon.</p>
          ))}
      </section>
    </div>
  );
}
