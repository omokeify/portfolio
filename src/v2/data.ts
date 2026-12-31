// Content for the index-style home page.
// Anything marked TODO(fredy) is a placeholder waiting for a real fact.

export const profile = {
  name: "Fredy Omoke",
  initials: "F",
  practice: "Product engineer",
  practiceLong: "Product engineer & Web3 architect",
  basedIn: "Nigeria",
  status: "Open for projects", // TODO(fredy): confirm the wording you want
  email: "fredyomoke@gmail.com",
  tagline:
    "I build the digital rails and decentralized ecosystems for the next generation of finance.",
  since: "2022",
};

export const socials = [
  { label: "X", handle: "@n1fredy", href: "https://x.com/n1fredy" },
  { label: "LinkedIn", handle: "fredyomoke", href: "https://www.linkedin.com/in/fredyomoke/" },
  { label: "GitHub", handle: "omokeify", href: "https://github.com/omokeify" },
  { label: "WhatsApp", handle: "Chat", href: "https://wa.me/2347039662696" },
  { label: "The Fredy Letter", handle: "Weekly", href: "https://letter.fredyomoke.xyz" },
];

export const about = {
  paragraphs: [
    "I'm Fredy, and I build real systems that connect infrastructure to real-world impact. Most developers focus on code. I focus on adoption.",
    "Fintech, Web3 and AI agents. Whether it's financial rails for people offline in Africa or AI that does the work for you, I bridge the gap between complex tech and simple UX.",
    "I've spent over five years across blockchain development, community building and go-to-market, so I ship the product and the story that gets people using it.",
  ],
  focus: "AI agents, Fintech, Web3, Payments, Growth",
  availability: "Open to new projects and partnerships",
  stack: [
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "Solidity",
    "Hedera SDK",
    "Circle",
    "Supabase",
    "PostgreSQL",
    "Product engineering",
    "AI agents",
  ],
};

export interface Role {
  title: string;
  org: string;
  href?: string;
  start: string;
  end: string;
  current: boolean;
  summary: string;
  type: string;
  where: string;
  tags: string[];
  placeholder?: boolean;
}

export const roles: Role[] = [
  {
    title: "Founder & Lead Developer",
    org: "Arcle",
    href: "https://arcle.xyz",
    start: "TODO", // TODO(fredy): start month and year
    end: "Now",
    current: true,
    summary:
      "An AI-first money app: shop, pay, send money and run a business through one conversation, with naira and USDC kept on separate rails.",
    type: "Founder",
    where: "Nigeria",
    tags: ["Next.js", "TypeScript", "AI agents", "Circle", "Supabase"],
    placeholder: true,
  },
  {
    title: "Founder",
    org: "Feyron",
    href: "https://feyron.site",
    start: "TODO", // TODO(fredy)
    end: "Now",
    current: true,
    summary:
      "An AI productivity and technology agency: workflow automation, websites and platforms, and fintech integrations, Nigeria first.",
    type: "Founder",
    where: "Remote",
    tags: ["AI automation", "Websites", "Integrations"],
    placeholder: true,
  },
  {
    title: "Full Stack Developer",
    org: "Techivation",
    start: "May 2025",
    end: "Now",
    current: true,
    summary:
      "Building and maintaining Techivation's full web and SaaS ecosystem powering audio plugin licensing and management.",
    type: "Part-time",
    where: "Remote",
    tags: ["Full stack", "SaaS", "Licensing"],
  },
  {
    title: "Full Stack Engineer",
    org: "VexLogic",
    start: "Jun 2025",
    end: "Now",
    current: true,
    summary:
      "Developing an AI-powered SaaS platform with real-time collaboration, billing systems, and intelligent document management.",
    type: "Part-time",
    where: "Remote",
    tags: ["AI", "Real-time", "Billing"],
  },
  {
    title: "Full Stack Developer",
    org: "Comra AI",
    start: "Nov 2024",
    end: "Now",
    current: true,
    summary:
      "Building immersive 3D virtual tour systems using React Three Fiber, Prisma, and PostgreSQL for real estate and architecture.",
    type: "Full-time",
    where: "Remote",
    tags: ["React Three Fiber", "Prisma", "PostgreSQL"],
  },
  {
    title: "Frontend Developer",
    org: "Digital Natives",
    start: "Feb 2024",
    end: "Oct 2024",
    current: false,
    summary:
      "Built scalable web apps and reusable UI systems using React, Next.js, and Tailwind CSS for enterprise clients.",
    type: "Full-time",
    where: "Remote",
    tags: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    title: "Frontend Developer",
    org: "Fintechracy",
    start: "Nov 2023",
    end: "Mar 2024",
    current: false,
    summary:
      "Developed a mobile-first PWA for financial management with offline storage, barcode scanning, and performance optimization.",
    type: "Full-time",
    where: "Remote",
    tags: ["PWA", "Offline", "Fintech"],
  },
  {
    title: "Software Engineer",
    org: "Codintex",
    start: "Jul 2022",
    end: "Sep 2023",
    current: false,
    summary:
      "Worked on enterprise desktop apps using .NET and C#, gaining foundational experience in backend systems and security.",
    type: "Internship",
    where: "Remote",
    tags: [".NET", "C#", "Security"],
  },
];

export interface Work {
  slug: string;
  name: string;
  tagline: string;
  cats: string;
  year: string;
  image?: string;
  tint: string; // flat background colour behind the frame
  ink?: string; // text colour on the poster
  live?: string;
  code?: string;
  caseStudy?: string;
  featured?: boolean;
}

export const works: Work[] = [
  {
    slug: "arcle",
    name: "Arcle",
    tagline: "Your money, run by one conversation",
    cats: "Fintech · AI agents",
    year: "2026",
    image: "/v2/arcle.webp",
    tint: "#d4f534",
    live: "https://arcle.xyz",
    featured: true,
  },
  {
    slug: "vault",
    name: "The Vault",
    tagline: "Copy-paste prompts, skills and workflows for any agent",
    cats: "AI · Product",
    year: "2026",
    image: "/v2/vault.webp",
    tint: "#c8b9ff",
    live: "https://vault.fredyomoke.xyz",
    featured: true,
  },
  {
    slug: "letter",
    name: "The Fredy Letter",
    tagline: "A weekly letter on AI trends, prompts and making money with AI",
    cats: "Media · Growth",
    year: "2026",
    image: "/v2/letter.webp",
    tint: "#bfe3d0",
    live: "https://letter.fredyomoke.xyz",
    featured: true,
  },
  {
    slug: "arcle-dot",
    name: "Arcle Dot",
    tagline: "A chat-first agent that does the errand for you",
    cats: "AI agents · Mobile",
    year: "2026",
    tint: "#2a2a2a",
    ink: "#d4f534",
    featured: true,
  },
  {
    slug: "harapay",
    name: "HaraPay",
    tagline: "Send and receive crypto over USSD, no internet needed",
    cats: "Web3 · Payments",
    year: "2024",
    tint: "#f4c7d8",
    ink: "#1e1e1e",
    caseStudy: "/project/harapay",
    featured: true,
  },
  {
    slug: "blink",
    name: "Blink",
    tagline: "An onboarding platform that removes manual intake work",
    cats: "AI · Automation",
    year: "2024",
    image: "/v2/blink.webp",
    tint: "#e7e7e7",
    live: "https://onb3d.vercel.app/",
    caseStudy: "/project/onb3d",
    featured: true,
  },
  {
    slug: "flippay",
    name: "FlipPay",
    tagline: "Gift card and crypto exchange with naira payouts",
    cats: "Fintech · Web3",
    year: "2024",
    image: "/v2/flippay.webp",
    tint: "#ffd8b0",
    live: "https://www.flippay.app/",
    caseStudy: "/project/flippay",
    featured: true,
  },
  {
    slug: "cipherquest",
    name: "CipherQuest",
    tagline: "On-chain puzzles that pay out from a smart contract",
    cats: "Web3 · Gaming",
    year: "2024",
    image: "/v2/cipherquest.webp",
    tint: "#b9d4ff",
    live: "https://cipherquest.xyz/",
    caseStudy: "/project/cipherquest",
    featured: true,
  },
  {
    slug: "traderush",
    name: "TradeRush",
    tagline: "A momentum terminal for fast market signals",
    cats: "Fintech · Trading",
    year: "2024",
    image: "/v2/traderush.webp",
    tint: "#d6d6d6",
    live: "https://traderush-dusky.vercel.app/",
    code: "https://github.com/omokeify/traderush",
    caseStudy: "/project/traderush",
    featured: true,
  },
  {
    slug: "ceo",
    name: "CEO",
    tagline: "A multi-agent executive assistant that briefs, not just sorts",
    cats: "AI agents",
    year: "2025",
    tint: "#1e1e1e",
    ink: "#e7e7e7",
    code: "https://github.com/omokeify/ceo",
    caseStudy: "/project/ceo-elite",
  },
  {
    slug: "textrp",
    name: "TextRP",
    tagline: "Community growth for a wallet-native messaging app on XRPL",
    cats: "Web3 · Growth",
    year: "2024",
    image: "/v2/textrp.webp",
    tint: "#cfe9ff",
    live: "https://textrp.io/",
    caseStudy: "/project/textrp",
  },
  {
    slug: "froodi",
    name: "Froodi",
    tagline: "An agentic workflow agent",
    cats: "AI agents",
    year: "2026",
    tint: "#e9fe9f",
    ink: "#1e1e1e",
    live: "https://froodi.xyz",
  },
  {
    slug: "pilot",
    name: "Pilot",
    tagline: "An Android phone agent that works with any model key",
    cats: "AI agents · Android",
    year: "2026",
    tint: "#c8b9ff",
    ink: "#1e1e1e",
  },
  {
    slug: "groupii",
    name: "Groupii",
    tagline: "A learning and community platform, starting with a vibecoding bootcamp",
    cats: "Community · EdTech",
    year: "2026",
    tint: "#ffffff",
    ink: "#1e1e1e",
  },
  {
    slug: "ans",
    name: "ANS",
    tagline: "Arc Name Service: @handles on Arc and Circle infrastructure",
    cats: "Web3 · Identity",
    year: "2026",
    tint: "#2a2a2a",
    ink: "#c8b9ff",
  },
];

export interface Milestone {
  kind: string;
  date: string;
  title: string;
  org: string;
  body: string;
  status?: string;
  placeholder?: boolean;
}

export const milestones: Milestone[] = [
  {
    kind: "Recognition",
    date: "2026",
    title: "Arc Ambassador (Architect)",
    org: "Arc",
    body: "Ambassador at Architect level in the Arc ecosystem, which gives Arcle direct access to Arc's builders and infrastructure.",
  },
  {
    kind: "Hackathon",
    date: "Oct 2026",
    title: "Zenith Bank Zecathon 6.0",
    org: "Zenith Bank",
    body: "Entered the Smart SME Financing track with Elcra, an AI credit-scoring engine for banks, as one of a team of four developers.",
    status: "Submitted", // TODO(fredy): add the result if you have it
    placeholder: true,
  },
  {
    kind: "Hackathon",
    date: "Oct 2026",
    title: "Agentic Banking Hackathon",
    org: "Airwallex · HackerEarth",
    body: "Built an Arcle Pool Agent: an agent that runs group import pools, with agent-issued virtual cards.",
    status: "Entry", // TODO(fredy): add the result if you have it
    placeholder: true,
  },
  {
    kind: "Challenge",
    date: "2026",
    title: "Agent Hub Skills Challenge",
    org: "Bitget",
    body: "Shipped three agent products: TradeDesk Agent, Copy Trader Scout and Earn Optimizer.",
    status: "Submitted", // TODO(fredy): add the result if you have it
    placeholder: true,
  },
  {
    kind: "Community",
    date: "Now",
    title: "Department Lead, Database, Accounts & Records",
    org: "The Compass",
    body: "Runs the member database, contributor points, financial tracking and monthly reporting dashboards.",
  },
];
