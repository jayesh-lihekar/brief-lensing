// Ready-made client requests for the Examples view and quick-start chips.

const SMALL_BUSINESS_REQUEST =
  "Hi, I need a modern website for my business. It should have a home page, about page, and a contact form. I'll share the logo and content. Please do it quickly and within a reasonable budget.";

export const EXAMPLE_REQUESTS = [
  {
    id: "ex-business-site",
    title: "Small Business Website",
    tag: "Vague Timeline & Budget",
    description:
      "Classic starter inquiry with confirmed pages and client-provided assets, but vague design, deadline, and budget wording.",
    text: SMALL_BUSINESS_REQUEST,
  },
  {
    id: "ex-conflicting-ecommerce",
    title: "E-commerce Store Redesign",
    tag: "Conflicting Numbers",
    description:
      "Detailed scope with clear features, alongside conflicting budget figures and delivery dates that require client confirmation.",
    text:
      "We need an online store built on Shopify with product search, cart, and Stripe checkout. We will provide product photos and descriptions. Budget is $4,500, though finance mentioned $3,000 max. We need to launch by 15 November 2026, or ideally 01 November 2026 before holiday sales.",
  },
  {
    id: "ex-saas-landing",
    title: "B2B SaaS Marketing Site",
    tag: "Well-Specified",
    description:
      "Structured brief with target audience, 5 pages, tech stack, and concrete timeline and budget.",
    text:
      "Build a marketing website in Next.js and Vercel for B2B finance teams. Include Home, Product, Pricing, Case Studies, and Contact pages with a demo booking form and analytics. Budget is $8,000 and deadline is 20 December 2026. We will supply all brand guidelines and copy, and expect 2 revision rounds.",
  },
  {
    id: "ex-clinic-portal",
    title: "Dental Clinic Booking Website",
    tag: "Unclear Scope",
    description:
      "Short client message mentioning appointment booking and several pages without hosting, deadline, or budget.",
    text:
      "Looking for a clean and user-friendly website for our dental clinic with online appointment booking and a few informational pages for patients. We need it as soon as possible at an affordable price.",
  },
];
