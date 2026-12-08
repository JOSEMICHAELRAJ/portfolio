// All portfolio content lives here. Edit this file, not the components.
// Anything marked TODO is a placeholder waiting for your real material.

export const profile = {
  name: "Jose Michael Raj D",
  roles: ["Full-stack developer", "UI designer", "ML tinkerer"],
  tagline: "I sketch before I build.",
  status: "Open to 2027 roles",
  location: "Chennai, Tamil Nadu, India",
  email: "josemichaelrajd@gmail.com",
  github: "https://github.com/JOSEMICHAELRAJ",
  githubUser: "JOSEMICHAELRAJ",
  linkedin: "https://www.linkedin.com/in/jose-michael-raj-d-b60649297/",
  resume: "/resume.pdf",
  // Hero portrait. Put your photo in /public (e.g. public/cover.jpg) and set photo: "/cover.jpg".
  photo: "/cover.jpg",
  // Your hand-drawn self-portrait (About section). Put the image in /public and set e.g. "/self-portrait.jpg".
  selfPortrait: "/self-portrait.jpg",
  photoCaption: "Jose Michael",
  bio: [
    "I'm a final-year B.Tech Information Technology student at Loyola-ICAM College of Engineering and Technology, Chennai (graduating April 2027).",
    "I like problems where software meets real people: an assistive device for deaf-blind users, a risk-assessment tool for automotive engineers, a collaborative shopping platform. I design the interface, build the stack and ship it.",
  ],
  notes: [
    "B.Tech IT @ Loyola-ICAM, '27",
    "Football · Badminton · Athletics",
    "Sketching + music on repeat",
  ],
};

/** Contact form posts here if NEXT_PUBLIC_CONTACT_ENDPOINT is set (e.g. a Formspree URL). */
export const contactEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? "";

export const skills = [
  { group: "Languages", items: ["Python", "Java", "JavaScript"] },
  {
    group: "Web",
    items: [
      "HTML5",
      "CSS3",
      "Node.js",
      "Express",
      "Flask",
      "MongoDB",
      "SQLite",
    ],
  },
  {
    group: "AI / ML",
    items: [
      "TensorFlow",
      "OpenCV",
      "MediaPipe",
      "Pandas",
      "NumPy",
      "Gemini API",
    ],
  },
  { group: "Design & tools", items: ["Figma", "Canva", "GitHub", "VS Code"] },
];

export type Project = {
  slug: string;
  title: string;
  short: string;
  pitch: string;
  points: string[];
  stack: string[];
  links: { code: string; live: string; demo: string };
  /** Optional images in /public, used by the sketch <-> ship slider. */
  images: { sketch: string; shipped: string; shippedBg?: string };
  caseStudy: {
    problem: string;
    approach: string[];
    features: string[];
    roadblocks: string[]; // TODO: add your real roadblocks
    learned: string[]; // TODO: add what you learned
    note?: string; // small print at the end of the case study
  };
};

export const projects: Project[] = [
  {
    slug: "sign-language-communicator",
    title: "Sign Language Emergency Communicator",
    short: "Sign Language Communicator",
    pitch:
      "An assistive device that lets deaf-blind people signal an emergency with sign language, built around accessibility and rapid response.",
    points: [
      "Recognises signs from the camera with OpenCV, MediaPipe and a TensorFlow/Keras model trained on Sign Language MNIST.",
      "Real-time Flask + Socket.IO backend, with alerts sent through Twilio and nearby help found with the Google Maps Places API.",
    ],
    stack: [
      "Python",
      "Flask",
      "Socket.IO",
      "OpenCV",
      "MediaPipe",
      "TensorFlow",
      "SQLite",
      "Twilio",
    ],
    links: { code: "", live: "", demo: "" },
    images: { sketch: "/signsafe-flow.png", shipped: "/signsafe-shipped.jpg" },
    caseStudy: {
      problem:
        "In an emergency, people who are deaf-blind can find it hard to ask for help. The goal was an assistive device that lets them convey an emergency through sign language, quickly.",
      approach: [
        "Human-centred design: accessibility and rapid response came before features.",
        "Camera input is processed with OpenCV and MediaPipe, then classified by a TensorFlow/Keras model trained on the Sign Language MNIST dataset.",
        "A Flask + Socket.IO backend streams results in real time and stores data with SQLite and SQLAlchemy.",
        "Twilio sends the alert, and the Google Maps Places API finds help nearby.",
      ],
      features: [
        "Sign recognition from a live camera feed",
        "Emergency alerts via Twilio",
        "Nearby help lookup with Google Maps Places",
        "Real-time updates over Socket.IO",
      ],
      roadblocks: [
        "Clean frames for the sign model: the sign CNN was reading the coloured skeleton lines drawn on the frame instead of the hand itself. I changed the pipeline so the models get the clean camera frame, and the drawings go only on a separate display copy.",
        "A frozen server: the live video stream was blocking every other request, so the dashboard froze. I traced it to a mismatch between the web server's concurrency mode and the app's background threads, and moved the server to a threading-based setup.",
        "Alerts not reaching the dashboard: two parts of the app each created their own alert manager. Alerts from the camera never reached the dashboard and couldn't be cancelled. I unified them into one manager.",
        "A cancel/send race: a cancel arriving at the exact moment the countdown expired could still send the alert. I fixed it and covered it with a regression test.",
        "Offline resilience: I separated temporary failures (network outage, rate limiting) from permanent ones (invalid number), so only the temporary ones are retried.",
        'False positives: I added cooldowns, stable-hold requirements for signs, and a thumbs-up check that isn\'t confused with the similar-looking ASL letter "A".',
      ],
      learned: [],
    },
  },
  {
    slug: "shopease",
    title: "ShopEase: Full-Stack E-Commerce",
    short: "ShopEase",
    pitch:
      "A full-stack shopping platform with AI-powered features and a group cart that friends can fill together.",
    points: [
      "Built independently: Node.js, Express and MongoDB Atlas, with JWT authentication and bcrypt password hashing.",
      "AI shopping help through the OpenAI API; group cart with invite codes and contribution tracking.",
    ],
    stack: [
      "JavaScript (ES6+)",
      "HTML5",
      "CSS3",
      "Node.js",
      "Express.js",
      "MongoDB Atlas",
      "Mongoose",
      "JWT",
      "bcrypt",
      "Razorpay API",
      "OpenAI API",
      "Render",
    ],
    links: { code: "", live: "", demo: "" },
    images: {
      sketch: "/shopease-flow.png",
      shipped: "/shopease-shipped.jpg",
      shippedBg: "#fdf6f1",
    },
    caseStudy: {
      problem:
        "Online shopping is usually a solo activity. ShopEase explores a shared experience: a group cart that friends can fill together, plus AI help to find the right products.",
      approach: [
        "REST API with Node.js and Express, data in MongoDB Atlas through Mongoose.",
        "Authentication with JWT and bcryptjs password hashing.",
        "AI shopping features built on the OpenAI API.",
        "Razorpay checkout with every price calculated and every payment verified on the server.",
        "Deployed on Render, with the code on GitHub.",
      ],
      features: [
        "JWT-based sign-up and login",
        "AI-powered shopping assistance (OpenAI)",
        "Collaborative group cart with invite codes",
        "Contribution tracking per member",
        "Input validation on every endpoint, and access checks that limit group carts to their members",
        "A responsive layout tested down to 375px mobile screens",
      ],
      roadblocks: [
        "The hardest bug was in checkout. The server trusted the price and payment ID sent by the browser, so someone could pay ₹1 for any order.",
        "I moved all pricing to the server, verified Razorpay signatures with a timing-safe HMAC check, confirmed each payment with Razorpay's API and refunded automatically on any mismatch.",
        "I also fixed an overselling race condition with atomic stock updates, and stopped the server from crashing when the OpenAI key was missing.",
      ],
      learned: [],
    },
  },
  {
    slug: "tara-lite",
    title: "TARA Lite",
    short: "TARA Lite",
    pitch: "Run your first automotive threat analysis in 5 minutes.",
    points: [
      "Live green / amber / red risk scoring from a 4×4 impact-feasibility matrix, with plain-English threat descriptions and mitigations.",
      "Pure HTML, CSS and JavaScript with client-side PDF export (jsPDF); deployed on GitHub Pages and Vercel.",
    ],
    stack: [
      "HTML5",
      "CSS3",
      "Vanilla JavaScript",
      "jsPDF",
      "jsPDF-AutoTable",
      "JSON",
      "GitHub Pages",
      "Vercel",
    ],
    links: { code: "", live: "", demo: "" },
    images: {
      sketch: "/tara-flow.png",
      shipped: "/tara-shipped.png",
      shippedBg: "#0a0a0c",
    },
    caseStudy: {
      problem:
        "Since July 2024, UNECE R155 has required every new vehicle sold in the EU to have a cybersecurity Threat Analysis and Risk Assessment (TARA). Suppliers now have to comply, but the tools that exist are expensive and built for experts. Junior engineers given their first TARA deadline have no easy place to start. I built the tool I wished I'd had when I was learning TARA.",
      approach: [
        "Plain HTML, CSS and JavaScript, with no framework, no backend and no login. It runs entirely in the browser.",
        "All threat data is in one JSON file I wrote myself, so adding components needs no code changes.",
        'The interface uses a dark, glassy style with an animated "aurora" background, plus a light mode.',
        "I built it spec-first: scope, then requirements (PRD), then a technical spec, then a build checklist, with each feature delivered as its own small commit.",
      ],
      features: [
        "Pick a component: there are three vehicle systems, the Telematics Unit (TCU), the OTA Update Module and the Keyless Entry System.",
        "Rate the threats: 15 threats in total, each with a plain-English explanation and an R155 Annex 5 category tag, so you learn how the regulation is organised as you go.",
        'See the risk change live: two sliders per threat, Impact (Negligible to Severe) and Attack Feasibility (Very hard to Easy). A 4×4 risk matrix turns them into Low, Medium or High, and the card\'s border and badge turn green, amber or red as you drag. This is the moment risk "clicks".',
        "Read the mitigations: Medium and High threats show 1–3 suggested mitigations. Low threats don't, which teaches that low risks can be accepted.",
        'Check the method: a "How is risk calculated?" panel shows the risk matrix with the current threat\'s cell highlighted.',
        "Export a PDF: a dated report (TARA_[Component]_[Date].pdf), drawn directly with jsPDF and AutoTable, ready to hand to a manager as a first-pass assessment.",
        "Small touches: a live summary bar and progress counter, a warning before you leave with unsaved ratings, and a dark/light theme remembered between visits.",
      ],
      roadblocks: [],
      learned: [],
      note: "TARA Lite is a learning tool for first-pass assessments, not a certified compliance tool.",
    },
  },
  {
    slug: "collect",
    title: "Collect",
    short: "Collect",
    pitch:
      "An AI agent that handles awkward payment conversations for freelancers. It starts by only drafting messages and earns the right to send them itself, one client at a time.",
    points: [
      "A trust ladder for each client: approvals raise the score (+15), rejections (−10) and undone auto-sends (−25) lower it, unlocking drafts only, then automatic routine reminders, then negotiation within your limits.",
      "The Trust Court: when a score crosses a threshold, a Prosecutor and a Defender argue from the same evidence, a Judge rules PROMOTE, HOLD or DEMOTE, and fixed rules in code check the verdict.",
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Prisma",
      "SQLite",
      "Groq",
      "OpenAI SDK",
    ],
    links: { code: "", live: "", demo: "" },
    images: {
      sketch: "/collect-flow.png",
      shipped: "/collect-shipped.png",
      shippedBg: "#0f1112",
    },
    caseStudy: {
      problem:
        "Freelancers lose money because chasing late invoices is uncomfortable. They put it off, write messages that are too soft or too harsh, and give in when a client pushes back. Fully automatic collection tools feel risky because one wrong message can damage a client relationship.",
      approach: [
        "The agent first sorts each client message as routine, negotiation or dispute.",
        "It pulls concrete terms out of the message (requested discount %, delay in days) and checks them against your limits for that client or your defaults.",
        "It then sends automatically, saves a draft for approval or escalates to you. It only sends on its own when the terms are known and within your limits.",
        "Every score change is stored as a TrustEvent, so the trust chart always adds up to the current score.",
        "Every hearing is stored as a TrustHearing with the evidence and both arguments, so it can be audited later.",
        "The fixed rules have the last word: no promotion to Level 2 without 3 unedited approvals and a paid invoice, and none at all if the client pays more than 14 days late on average.",
        "Built on Next.js 16 (App Router) with Prisma and SQLite (can switch to Postgres), calling openai/gpt-oss-120b on Groq through the OpenAI SDK.",
      ],
      features: [
        "An inbox for approving, editing or rejecting drafts",
        "Immediate escalation on words like refund, lawyer, chargeback or cancel, at any trust level",
        "Per-client limits on discount, delay and tone",
        "Pin a client's level so no hearing can change it",
        "A trust history chart and a record of Trust Court hearings",
        "A simulator for testing client replies",
        "A dashboard with outstanding, overdue and auto-sent totals",
        "Demo data with 8 clients covering every case",
      ],
      roadblocks: [
        "Empty model replies: gpt-oss-20b sometimes replied with nothing, so I moved everything to the 120b model and now treat an empty reply as an error.",
        "Messy JSON from the Judge: the parser strips code fences and pulls out the first {...} block.",
        "The model can't have the final say: fixed rules in code can turn a PROMOTE into a HOLD.",
        "LLM outages: if the model is down or not configured, approvals and payments still go through, and the response includes a hearingError.",
        "Checking limits needs concrete terms: the agent extracts numbers from the client's message and never auto-sends a negotiation reply without them.",
        "New Next.js 16 APIs: APIs and file structure had changed, so I worked from the docs that ship with the package instead of older habits.",
      ],
      learned: ["The model argues, the code decides."],
    },
  },
];

export const experience = [
  {
    role: "Graphic Designer & Social Media Design Intern",
    org: "RADITON Intelligence Pvt. Ltd.",
    period: "Nov 2025 – Jan 2026",
    points: [
      "Designed social media posts and marketing graphics for clients.",
      "Followed brand and design guidelines to keep content consistent and engaging.",
      "Worked with the team to deliver high-quality digital marketing assets.",
    ],
  },
];

export const education = {
  school: "Loyola-ICAM College of Engineering and Technology (Autonomous)",
  degree: "Bachelor of Technology, Information Technology",
  period: "Oct 2023 – Apr 2027",
  place: "Chennai, TN",
};

export const certifications = [
  "MATLAB Onramp",
  "MATLAB: Simulink Onramp",
  "Statistics Essentials with Python",
  "Fundamentals of Statistics and Visualization in Python",
];

/** TODO: add design samples you are allowed to show, e.g. { src: "/design/post1.jpg", caption: "Festival post" } */
export const designs: { src: string; caption: string }[] = [
  {
    src: "/designs/merry-christmas.jpg",
    caption: "Merry Christmas · DreamZone Tours & Travels",
  },
  {
    src: "/designs/dream-tour.jpg",
    caption: "Escape to Your Dream Tour · travel packages",
  },
  {
    src: "/designs/rameshwaram-trip.jpg",
    caption: "Rameshwaram Trip · services & packages",
  },
  {
    src: "/designs/happy-new-year.jpg",
    caption: "Happy New Year 2026 · DreamZone",
  },
];

/** Shown on the "currently" sticky note. */
export const now = {
  learning: "AWS Cloud Practitioner",
  building: "Crewof1",
  listening: "Ravyn Lenae – Love Me Not (feat. Rex Orange County)",
};

/** TODO: add tracks, e.g. { title: "Song", artist: "Artist", url: "https://..." } */
export const playlist: { title: string; artist: string; url?: string }[] = [
  { title: "Love Me Not (feat. Rex Orange County)", artist: "Ravyn Lenae" },
];

/** TODO: add personal sketches for the secret /sketches page. */
export const sketches: { src: string; caption: string }[] = [];

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Studio" },
  { id: "contact", label: "Contact" },
];

const norm = (s: string) => s.toLowerCase();
/** Does a project's stack use this skill? Powers the skill -> project highlight. */
export function projectUsesSkill(p: Project, skill: string) {
  const k = norm(skill);
  return p.stack.some((s) => norm(s).includes(k) || k.includes(norm(s)));
}
