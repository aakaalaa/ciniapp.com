// The questions and answers shown on /faq and /contact, and published as FAQPage structured data on /faq.
// Every answer must match what the app does today.
import { site, storeLink } from "../site";

export const faqGroups = [
  {
    title: "getting started",
    items: [
      {
        q: "what is cini?",
        a: "<p>cini is an iPhone app that recommends movies and tv shows based on your mood and your taste. pick up to two moods, choose a movie or a show, and cini gives you one great pick at a time.</p>",
      },
      {
        q: "why does picking something to watch take so long?",
        a: "<p>too many choices. it's called decision paralysis: the more there is to pick from, the harder it is to pick. cini narrows it to one pick at a time, based on your mood and your taste. <a href=\"/guides/decision-paralysis/\">read more</a>.</p>",
      },
      {
        q: "where can I download cini?",
        a: `<p>cini is on the <a href="${storeLink("faq")}">App Store</a> for iPhone. android isn't available yet.</p>`,
      },
      {
        q: "is cini free?",
        a: `<p>cini is free to download. after a 7-day free trial, it's ${site.pro.monthly} a month or ${site.pro.yearly} a year. the app shows you the price and what's included before you pay.</p>`,
      },
      {
        q: "which devices does cini work on?",
        a: "<p>cini is built for iPhone. playing on your tv works with Apple TV.</p>",
      },
    ],
  },
  {
    title: "your account",
    items: [
      {
        q: "how do I sign in?",
        a: "<p>with your Apple or Google account. cini doesn't use passwords.</p>",
      },
      {
        q: "why does cini ask for my phone number?",
        a: "<p>to verify your account. we text you a one-time code when you sign up.</p>",
      },
      {
        q: "why does cini ask for my date of birth?",
        a: `<p>you need to be ${site.legal.minAge} or older to use cini, so we check your age when you sign up.</p>`,
      },
      {
        q: "how do I delete my account?",
        a: `<p>see <a href="/delete-account/">delete your account</a>. it explains how, and exactly what gets deleted.</p>`,
      },
    ],
  },
  {
    title: "using cini",
    items: [
      {
        q: "how do I get better picks?",
        a: "<p>rate titles you've watched, mark the ones you've already seen, and save or skip what cini shows you. each of these teaches cini a little more about your taste.</p>",
      },
      {
        q: "why did I get something outside my usual genres?",
        a: "<p>on purpose. a few picks in every set come from outside the genres you chose, so you can discover something new. if it's not for you, skip it and cini learns from that too.</p>",
      },
      {
        q: "how does playing on my tv work?",
        a: "<p>tap <strong>watch</strong>, then the Apple TV card. the first time, cini asks you to add a free Apple Shortcut called <strong>Play From Cini</strong> to your iPhone. after that, cini opens the title on your Apple TV in one tap.</p><p>if nothing happens, check that Play From Cini is still in your Shortcuts app. if it isn't, tap watch again and cini will offer to add it.</p>",
      },
      {
        q: "cini says a title is on a service, but it isn't. why?",
        a: `<p>streaming catalogs change often and differ by country, so availability can be out of date. tell us with the <a href="/contact/#message">message form</a> below and we'll look into it.</p>`,
      },
      {
        q: "where does cini's movie information come from?",
        a: `<p>titles, posters, cast and synopses come from <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a>. streaming availability comes from TMDB too, which gets it from JustWatch. ratings come from IMDb and Letterboxd. cini uses the TMDB api but is not endorsed or certified by TMDB.</p>`,
      },
    ],
  },
  {
    title: "cini points",
    items: [
      {
        q: "what are cini points?",
        a: "<p>you earn 20 cini points every time you rate a title. your points show how much you've helped cini learn your taste.</p><p>cini points have no cash value. you can't buy, sell, transfer or exchange them for money.</p>",
      },
    ],
  },
  {
    title: "privacy",
    items: [
      {
        q: "do you sell my data?",
        a: `<p>no. we don't sell your personal information, we don't show ads, and we don't track you across other apps or websites. read our <a href="/privacy/">privacy policy</a> for the details.</p>`,
      },
      {
        q: "can I get a copy of my data?",
        a: `<p>yes. <a href="/contact/#message">send us a message</a> using the email address on your account and we'll send it to you.</p>`,
      },
      {
        q: "can I correct my data?",
        a: `<p>Yes. <a href="/contact/#message">Send us a message</a> and tell us what to change.</p>`,
      },
    ],
  },
  {
    title: "work with us",
    items: [
      {
        q: "I'm press or a partner. how do I reach you?",
        a: `<p><a href="/contact/#message">Send us a message</a> and say what you have in mind.</p>`,
      },
      {
        q: "I'm an investor. how do I reach you?",
        a: `<p><a href="/contact/#message">Send us a message</a> and say you're an investor.</p>`,
      },
    ],
  },
];

/** An answer as plain text (for structured data). */
export const plain = (html: string) =>
  html.replace(/<\/p>\s*<p>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

export const faqSchema = {
  "@type": "FAQPage",
  mainEntity: faqGroups.flatMap((g) =>
    g.items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: plain(i.a) },
    })),
  ),
};
