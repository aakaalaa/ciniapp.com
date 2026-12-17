// One place for everything that is shared across pages.
// Edit here, not in the page files.

export const site = {
  name: "Cini",
  url: "https://ciniapp.com",
  tagline: "What to watch. Found.",
  description:
    "Can't decide what to watch? Pick your mood and Cini gives you one great pick in seconds, then sends it to your TV.",

  email: "hello@ciniapp.com", // shown only where the law asks for an email address (Privacy Policy, Terms)
  // Every other "contact us" on the site points here: the Message us form at the bottom of the Contact page.
  messageUrl: "/contact/#message",
  investorEmail: "abimbola@ciniapp.com",

  // Leave a link empty ("") to hide that icon. Never ship a dead link.
  // Same links as the `socials` collection in Firestore (project kini-x).
  social: {
    instagram: "https://www.instagram.com/getcini",
    tiktok: "https://www.tiktok.com/@getcini",
    youtube: "https://www.youtube.com/@getcini",
    linkedin: "https://www.linkedin.com/company/ciniapp",
  },

  // The App Store listing is live. Android has no listing yet: those visitors get the waitlist.
  // Use storeLink("placement") for every App Store button, so App Store Connect can show which one drove the download.
  store: {
    status: "live" as "coming-soon" | "live",
    appStoreUrl: "https://apps.apple.com/us/app/cini-what-to-watch/id6767471170",
    appStoreId: "6767471170",
    // Campaign links only count in App Store Connect when they carry the account's provider token.
    // Get it in App Store Connect > Analytics > Sources > Campaigns > Create campaign link (the number after pt=), paste it here.
    providerToken: "128875352",
    playStoreUrl: "",
  },

  // Where /invite (the link in a friend's text) sends people. Kept apart from `store` so the rest of the site keeps saying
  // "coming soon" until launch. Leave a URL empty ("") until its listing is live: that phone then gets the waitlist.
  invite: {
    appStoreUrl: "https://apps.apple.com/app/id6767471170",
    appStoreId: "6767471170", // for Safari's smart app banner
    playStoreUrl: "",
  },

  // Legal. Who provides Cini until an LLC exists, and which law governs the Terms.
  legal: {
    provider: "Abimbola Akala, doing business as Cini",
    governingLaw: "California",
    lastUpdated: "December 1, 2026",
    minAge: 13,
  },

  // Cini's paid plan. Used by /pro and /pro/thanks (Stripe sends people back to these pages). Keep in step with the Stripe prices.
  pro: {
    trialDays: 7,
    monthly: "$4",
    yearly: "$33",
  },

  // Flip to true once Profile > Settings > Delete account exists in the app.
  // (Apple requires in-app deletion before review.)
  inAppDeletion: true,

  // Google Apps Script web app ("Cini waitlist" project, see waitlist-apps-script.gs) that appends to the
  // "Kini Waitlist" Google Sheet. Empty = the form shows an error instead of pretending to save.
  // The "Message us" box on Contact posts here (cloud function submitSupportMessage in Firebase project kini-x).
  // Empty = Send opens the visitor's email app with their message filled in instead.
  supportEndpoint: "https://us-central1-kini-x.cloudfunctions.net/submitSupportMessage",

  waitlistEndpoint: "https://script.google.com/macros/s/AKfycbzbEkczlJSABxlXFmrNK9nUtwQptycNMp6JjFRhVqMIlPvp_GQidExaaRy45O8zWqFh/exec",
};

/** The App Store link for one placement on the site (e.g. "home-hero", "nav", "footer"), with its campaign token. */
export function storeLink(placement: string): string {
  const { appStoreUrl, providerToken } = site.store;
  const params = new URLSearchParams();
  if (providerToken) params.set("pt", providerToken);
  params.set("ct", placement);
  params.set("mt", "8");
  return `${appStoreUrl}?${params.toString()}`;
}

export const nav = [
  { href: "/about/", label: "about" },
  { href: "/how-it-works/", label: "how it works" },
  { href: "/contact/", label: "contact" },
];

export const legalNav = [
  { href: "/privacy/", label: "privacy" },
  { href: "/terms/", label: "terms" },
  { href: "/delete-account/", label: "delete account" },
  { href: "/contact/", label: "contact" },
];
