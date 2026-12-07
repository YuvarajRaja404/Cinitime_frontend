// Policy text for the Policies page. These are drafts: have them checked by a lawyer before launch,
// and change the details (for example the refund window) to match how Cinitimes really works.
export const UPDATED = "7 December 2026";

// Blocks: { type: "p", text } or { type: "ul", items: [] }
export const POLICY_TABS = [
  {
    id: "privacy",
    label: "Privacy Policy",
    title: "Privacy Policy",
    blocks: [
      {
        type: "p",
        text: "We collect the details you add to your portfolio (name, photos, videos, contact information) and basic usage data such as profile visits. Public portfolio content is visible to anyone with the link.",
      },
      {
        type: "ul",
        items: [
          "Your data is never sold to third parties.",
          "You can edit or delete your portfolio at any time.",
          "Payment details are handled by our payment partner and are not stored by Cinitimes.",
        ],
      },
      {
        type: "p",
        text: "We use your details to show your portfolio to recruiters, to run auditions and applications, and to send you messages about your account. Recruiters can see the details you choose to put on your public profile.",
      },
      { type: "p", text: "To ask for your data to be corrected or removed, use the details on the Contact tab." },
    ],
  },
  {
    id: "terms",
    label: "Terms & Conditions",
    title: "Terms & Conditions",
    blocks: [
      {
        type: "p",
        text: "By creating an account or using Cinitimes you agree to these terms. Cinitimes is a platform where actors, models and artists show their work and recruiters post casting requirements.",
      },
      {
        type: "ul",
        items: [
          "Give true information and keep your password safe. You are responsible for what happens in your account.",
          "Only upload photos, videos and text that you own or have the right to use. Do not upload anyone else's pictures.",
          "Artists under 18 must have an account created and managed by a parent or guardian.",
          "Recruiters must post real requirements and must not ask actors for money to be considered for a role.",
          "Do not post anything illegal, abusive or misleading. We may remove content or close accounts that break these rules.",
          "Cinitimes does not promise that you will be cast or hired. Agreements between actors and recruiters are between them.",
        ],
      },
      { type: "p", text: "We may update these terms from time to time. The date at the top of this page shows the latest version." },
    ],
  },
  {
    id: "refund",
    label: "Refund & Cancellation",
    title: "Refund & Cancellation",
    blocks: [
      {
        type: "p",
        text: "You can cancel a paid plan at any time from Plans and payment. Your plan stays active until the end of the period you have paid for.",
      },
      {
        type: "ul",
        items: [
          "We do not refund a period that has already started.",
          "If you were charged by mistake or more than once, contact us within 7 days of the payment and we will review it.",
          "Approved refunds go back to the original payment method. The time it takes depends on your bank.",
        ],
      },
    ],
  },
  {
    id: "cookies",
    label: "Cookie Policy",
    title: "Cookie Policy",
    blocks: [
      {
        type: "p",
        text: "Cinitimes uses a small amount of storage in your browser. It keeps you logged in and remembers your light or dark theme choice.",
      },
      { type: "ul", items: ["We do not use advertising cookies.", "You can clear this storage at any time from your browser settings. You will be logged out if you do."] },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    title: "Contact",
    blocks: [
      {
        type: "p",
        text: "Write to us for help with your account, payments, or to report a profile or a casting call that looks fake. For a report, include the link to the profile or audition.",
      },
    ],
  },
];
